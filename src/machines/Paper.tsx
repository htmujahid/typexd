import type { JSX } from '@solidjs/web';
import { createMemo, For, onSettled } from 'solid-js';
import {
  MARGIN_LINES,
  PAGE_LINES,
  type Paper as PaperLayout,
} from '../typing/lines';
import { animate } from './animate';
import { LINE_HEIGHT } from './dimensions';
import PaperLine from './PaperLine';

interface Props {
  paper: PaperLayout;
  onPick: (line: number, column: number) => void;
}

const BOTTOM_MARGIN = 7;
const ROWS = MARGIN_LINES + PAGE_LINES + MARGIN_LINES;
const WRAPPED_ROWS = 9;
const FRONT_ROWS = 20;
const TAIL_ROWS = 15;
const DROP_TIME = 260;

const CURL_ANGLE = 8;
const CURL = Array.from({ length: 10 }, (_, strip) => {
  const bends = Array.from(
    { length: strip },
    (_, index) => ((index + 1) * CURL_ANGLE * Math.PI) / 180,
  );
  return {
    angle: (strip + 1) * CURL_ANGLE,
    up: bends.reduce((sum, bend) => sum + Math.cos(bend), 0) * LINE_HEIGHT,
    back: bends.reduce((sum, bend) => sum + Math.sin(bend), 0) * LINE_HEIGHT,
  };
});

const FRONT_HEIGHT = BOTTOM_MARGIN + FRONT_ROWS * LINE_HEIGHT;
const frontHeight = (rows: number) =>
  `${BOTTOM_MARGIN + Math.min(rows, FRONT_ROWS) * LINE_HEIGHT}px`;

interface CurlProps {
  class?: string;
  rows: number;
  from: number;
  children?: (strip: number) => JSX.Element;
}

function Curl(props: CurlProps) {
  return (
    <For each={CURL.slice(0, Math.max(0, props.rows))}>
      {(strip, index) => (
        <div
          class={['paper-curl', props.class]}
          style={{
            transform: `translate3d(0, ${-props.from - strip.up}px, ${-strip.back}px) rotateX(${strip.angle}deg)`,
          }}
        >
          {props.children?.(index())}
        </div>
      )}
    </For>
  );
}

export default function Paper(props: Props) {
  let front!: HTMLDivElement;
  onSettled(() =>
    animate(
      front,
      { height: ['0px', front.style.height] },
      {
        duration: 340,
        delay: DROP_TIME,
        easing: 'steps(9, end)',
        fill: 'backwards',
      },
    ),
  );

  const firstFlat = () => props.paper.line - FRONT_ROWS + 1;
  const lines = createMemo(() =>
    props.paper.lines.slice(Math.max(0, firstFlat()), props.paper.line + 1),
  );
  const rows = () => MARGIN_LINES + props.paper.line + 1;

  const pick = (event: MouseEvent & { currentTarget: HTMLElement }) => {
    const target = event.target as Element;
    const line = target.closest('.paper-line');
    if (!line) return;
    const cell = target.closest('.cell');
    const cells = [...line.children];
    props.onPick(
      Math.max(0, firstFlat()) +
        [...event.currentTarget.children].indexOf(line),
      cell ? cells.indexOf(cell) : cells.length,
    );
  };

  return (
    <>
      <div class="paper" ref={front} style={{ height: frontHeight(rows()) }}>
        <div class="paper-text" onClick={pick}>
          <For each={lines()} keyed={false}>
            {(line) => <PaperLine cells={line()} />}
          </For>
        </div>
      </div>
      <Curl rows={rows() - FRONT_ROWS} from={FRONT_HEIGHT}>
        {(strip) => (
          <PaperLine cells={props.paper.lines[firstFlat() - 1 - strip] ?? []} />
        )}
      </Curl>
    </>
  );
}

export function PaperTail(props: { line: number }) {
  let back!: HTMLDivElement;
  onSettled(() =>
    [back, ...back.parentElement!.querySelectorAll('.paper-curl')].forEach(
      (part) =>
        animate(
          part,
          { translate: ['0 -260px', '0 0'], opacity: [0, 1] },
          { duration: DROP_TIME, easing: 'ease-out' },
        ),
    ),
  );

  const rows = () =>
    Math.max(0, ROWS - WRAPPED_ROWS - MARGIN_LINES - props.line - 1);

  return (
    <>
      <div
        class="paper paper-tail"
        ref={back}
        style={{ height: `${Math.min(rows(), TAIL_ROWS) * LINE_HEIGHT}px` }}
      />
      <Curl
        class="paper-tail"
        rows={rows() - TAIL_ROWS}
        from={TAIL_ROWS * LINE_HEIGHT}
      />
    </>
  );
}
