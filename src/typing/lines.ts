import {
  isLineFeed,
  isReturn,
  MARGIN,
  strikeOver,
  type Cell,
  type Cells,
} from './cells';

export const PAPER_COLUMNS = 82;
export const MARGIN_LINES = 6;
export const PAGE_LINES = 58;
export const BELL_DISTANCE = 7;

export interface Paper {
  lines: Cell[][];
  line: number;
  column: number;
}

const endsLine = (cell: Cell) => isReturn(cell) || isLineFeed(cell);

export function layOutPage(cells: Cells): Cell[][] {
  const lines: Cell[][] = [[]];
  for (const cell of cells) {
    if (endsLine(cell)) lines.push([]);
    else lines[lines.length - 1].push(cell);
  }
  return lines;
}

export function lineRange(cells: Cells, line: number) {
  let start = 0;
  for (let passed = 0; passed < line; start++) {
    if (endsLine(cells[start])) passed++;
  }
  let end = start;
  while (end < cells.length && !endsLine(cells[end])) end++;
  return { start, end };
}

export function printAt(
  cells: Cells,
  at: { line: number; column: number; margin: number },
  key: Cell,
): Cells {
  const { start, end } = lineRange(cells, at.line);
  const index = start + at.column;
  if (index < end) {
    return cells.with(index, strikeOver(cells[index], key.glyphs, key.ink));
  }
  const gap = Array.from({ length: index - end }, (_, step) => ({
    ...key,
    glyphs: end - start + step < at.margin ? MARGIN : ' ',
  }));
  return [...cells.slice(0, end), ...gap, key, ...cells.slice(end)];
}
