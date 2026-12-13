import { createMemo, createSignal, onCleanup } from 'solid-js';
import type { Margins, Spacing } from '../machines/controls';
import type { Sound } from '../sound/sound';
import {
  isLineFeed,
  LINE_FEED,
  MARGIN,
  readCell,
  RETURN,
  type Cells,
  type Ink,
} from './cells';
import {
  BELL_DISTANCE,
  layOutPage,
  lineRange,
  PAGE_LINES,
  PAPER_COLUMNS,
  printAt,
} from './lines';
import { createStrokes } from './strokes';

interface Options {
  ink: () => Ink;
  margins: () => Margins;
  spacing: () => Spacing;
  onSound: (sound: Sound) => void;
}

interface Place {
  line: number | null;
  column: number | null;
}

const AT_END: Place = { line: null, column: null };

export type Jam = readonly [first: string, second: string];

export type Sheet = 'in' | 'leaving' | 'out';

const PULL_TIME = 520;
const JAM_GAP = 20;

export type Move =
  | 'left'
  | 'right'
  | 'word-left'
  | 'word-right'
  | 'line-start'
  | 'line-end'
  | 'page-start'
  | 'page-end';

const TAB_STOPS: readonly number[] = [5, 15, 25, 35, 45, 55, 65, 75];

export function toText(cells: Cells) {
  let text = '';
  for (const cell of cells) {
    if (cell.struck || cell.glyphs === MARGIN) continue;
    if (!isLineFeed(cell)) text += readCell(cell);
    else if (text && !text.endsWith('\n')) text += '\n';
  }
  return text.replace(/ +$/gm, '');
}

export function createWriting(options: Options) {
  const [cells, setCells] = createSignal<Cells>([]);
  const strokes = createStrokes((sound) => options.onSound(sound));
  const lines = createMemo(() => layOutPage(cells()));
  const text = createMemo(() => toText(cells()));
  const [sheet, setSheet] = createSignal<Sheet>('in');
  const [jam, setJam] = createSignal<Jam | null>(null);
  let lastKey = { character: '', at: -Infinity };
  const [held, setHeld] = createSignal(false);
  const [latched, setLatched] = createSignal(false);
  const marginReleased = () => held() || latched();
  const [slipping, setSlipping] = createSignal(false);
  const [tabStops, setTabStops] = createSignal(TAB_STOPS);
  const [place, setPlace] = createSignal<Place>(AT_END);
  const lastLine = () => lines().length - 1;
  const line = () => place().line ?? lastLine();
  const lineAt = (index: number) => lines()[index] ?? [];
  const lengthOf = (index: number) => lineAt(index).length;
  const restColumn = (index: number) =>
    lengthOf(index) || options.margins().left;
  const column = () => place().column ?? restColumn(line());
  const lineStart = () => {
    const { left } = options.margins();
    return marginReleased() || column() < left ? 0 : left;
  };
  const lineEnd = () => {
    const { right } = options.margins();
    return marginReleased() || slipping() || column() > right
      ? PAPER_COLUMNS
      : right;
  };
  const travel = (next: Place) => {
    setPlace(next);
    setSlipping(false);
  };
  const blankLines = () =>
    Array.from({ length: line() - lastLine() }, () => cell(RETURN));
  const paper = createMemo(() => ({
    lines: [...lines(), ...blankLines().map(() => [])],
    line: line(),
    column: column(),
  }));
  const isEmpty = () => cells().length === 0;
  const atEdge = () => column() >= lineEnd();
  const atPageEnd = () => line() === PAGE_LINES - 1;
  const isOverPage = () => line() < lastLine() || column() < lengthOf(line());

  const goTo = (nextLine: number, nextColumn: number) =>
    travel({
      line: nextLine === lastLine() ? null : nextLine,
      column: nextColumn === restColumn(nextLine) ? null : nextColumn,
    });

  const cell = (glyphs: string) => ({
    glyphs,
    struck: false,
    ink: options.ink(),
  });

  const ringAt = (at: number) => {
    if (at === options.margins().right - BELL_DISTANCE) strokes.ring();
  };

  const jams = (character: string, at: number) => {
    const last = lastKey;
    lastKey = { character, at };
    if (at - last.at >= JAM_GAP) return false;
    if (character.toLowerCase() === last.character.toLowerCase()) return false;
    setJam([last.character, character]);
    return true;
  };

  const freeBars = () => {
    setJam(null);
    options.onSound('click');
  };

  const pressKey = (input: string, at?: number) => {
    if (input === ' ') type(input);
    else if (jam()) options.onSound('back');
    else if (at !== undefined && jams(input, at)) options.onSound('jam');
    else type(input);
  };

  const type = (input: string) => {
    const margin = options.margins().left;
    let next: Cells = [...cells(), ...blankLines()];
    let at = column();

    for (const character of input) {
      if (at >= lineEnd()) {
        options.onSound('back');
        break;
      }
      next = printAt(
        next,
        { line: line(), column: at, margin },
        cell(character),
      );
      at++;
      strokes.type(character);
      ringAt(at);
    }
    if (at === column()) return;
    if (sheet() !== 'in') {
      travel({ line: null, column: at });
      return;
    }
    const { start, end } = lineRange(next, line());
    travel({
      line: line() < lastLine() ? line() : null,
      column: at === end - start ? null : at,
    });
    setCells(next);
  };

  const tab = () => {
    const stop = Math.min(
      ...[...tabStops(), options.margins().left].filter(
        (item) => item > column(),
      ),
    );
    if (stop < lineEnd()) {
      type(' '.repeat(stop - column()));
    } else options.onSound('back');
  };

  const setTab = () => {
    setTabStops((stops) => [...new Set([...stops, column()])]);
    options.onSound('click');
  };

  const clearTab = () => {
    options.onSound(tabStops().includes(column()) ? 'click' : 'back');
    setTabStops((stops) => stops.filter((item) => item !== column()));
  };

  const carriageReturn = () => {
    if (sheet() !== 'in') {
      travel(AT_END);
      setLatched(false);
      strokes.returnCarriage();
      return;
    }
    if (atPageEnd()) {
      options.onSound('back');
      return;
    }
    const target = Math.min(line() + options.spacing(), PAGE_LINES - 1);
    const added = target - Math.max(line(), lastLine());
    if (added > 0) {
      const feeds = Array.from({ length: added - 1 }, () => cell(LINE_FEED));
      setCells([...cells(), ...blankLines(), cell(RETURN), ...feeds]);
      travel(AT_END);
    } else {
      travel({
        line: target === lastLine() ? null : target,
        column: lengthOf(target) ? options.margins().left : null,
      });
    }
    setLatched(false);
    strokes.returnCarriage();
  };

  const toggleMarginRelease = () => {
    if (held()) return false;
    if (jam()) {
      freeBars();
      return false;
    }
    setLatched((on) => !on);
    options.onSound('click');
    return true;
  };

  const holdMarginRelease = (down: boolean) => {
    if (down && jam()) {
      freeBars();
      return;
    }
    setHeld(down);
    if (!down) return;
    setSlipping(column() === options.margins().right);
    options.onSound('click');
  };

  const roll = (lines: number) => {
    if (sheet() !== 'in') {
      if (sheet() === 'out' && lines > 0) {
        setSheet('in');
        options.onSound('feed');
      } else options.onSound('click');
      return;
    }
    const next = Math.min(PAGE_LINES - 1, Math.max(0, line() + lines));
    if (next === line()) return;
    goTo(next, column());
    options.onSound('click');
  };

  const move = (to: Move) => {
    const from = column();
    const written = lineAt(line())
      .map((item) => (item.glyphs === MARGIN ? ' ' : readCell(item)))
      .join('');
    const columns: Record<Move, number> = {
      left: from - 1,
      right: from + 1,
      'word-left': written.slice(0, from).search(/\S+\s*$/),
      'word-right': from + written.slice(from).match(/^\S*\s*/)![0].length,
      'line-start': lineStart(),
      'line-end': written.length,
      'page-start': lineStart(),
      'page-end': lengthOf(lastLine()),
    };
    const next = Math.min(
      Math.max(columns[to], Math.min(lineStart(), from)),
      Math.max(lineEnd(), written.length, from),
    );
    if (to === 'page-end') travel(AT_END);
    else goTo(to === 'page-start' ? 0 : line(), next);
    if (to === 'right' && next > from) ringAt(next);
    options.onSound(next > from ? 'space' : 'back');
  };

  const moveTo = (toLine: number, toColumn: number) => {
    const from = column();
    const nextLine = Math.min(toLine, PAGE_LINES - 1);
    const next = Math.min(
      Math.max(toColumn, lineStart()),
      Math.max(lineEnd(), lengthOf(nextLine)),
    );
    if (nextLine === line() && next === from) return;
    goTo(nextLine, next);
    options.onSound('click');
    const bell = options.margins().right - BELL_DISTANCE;
    if (from < bell && next >= bell) strokes.ring();
  };

  let pulling: ReturnType<typeof setTimeout> | undefined;
  onCleanup(() => clearTimeout(pulling));

  const takeOutPaper = () => {
    if (sheet() !== 'in') {
      options.onSound('click');
      return;
    }
    setSheet('leaving');
    options.onSound('feed');
    pulling = setTimeout(() => {
      travel({ line: null, column: column() });
      setCells([]);
      setSheet('out');
    }, PULL_TIME);
  };

  return {
    atEdge,
    atPageEnd,
    carriageReturn,
    clearTab,
    freeBars,
    holdMarginRelease,
    isEmpty,
    isOverPage,
    jam,
    marginReleased,
    move,
    moveTo,
    paper,
    pressKey,
    returns: strokes.returns,
    rings: strokes.rings,
    roll,
    setTab,
    sheet,
    strike: strokes.strike,
    tab,
    tabStops,
    takeOutPaper,
    text,
    toggleMarginRelease,
    type,
  };
}

export type Writing = ReturnType<typeof createWriting>;
