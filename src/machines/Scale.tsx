import { For } from 'solid-js';
import type { Controls } from './controls';
import { CENTER_COLUMN, CHARACTER_WIDTH, SCALE } from './dimensions';
import { planeStyle, type Point } from './geometry';
import MarginStops from './MarginStops';
import Screw from './Screw';

const atColumn = (column: number) => (CENTER_COLUMN - column) * CHARACTER_WIDTH;
const COLUMNS = Array.from({ length: 86 }, (_, index) => index - 2);

const lift = ([z, y]: Point): Point => [z + 0.8, y + 0.5];

export default function Scale(props: { controls: Controls }) {
  return (
    <>
      <svg
        class="scale"
        viewBox="-352 0 704 35.8"
        style={planeStyle(lift(SCALE.front), lift(SCALE.back), 704)}
      >
        <rect
          x="-340"
          y="5"
          width="680"
          height="26"
          rx="3"
          fill="#f1e7cf"
          stroke="#131211"
        />
        <Screw x={-348} y={18} turn={25} radius={4} />
        <Screw x={348} y={18} turn={-40} radius={4} />
        <For each={COLUMNS}>
          {(column) => (
            <path
              d={`M${atColumn(column)} 5v${column % 10 === 0 ? 11 : column % 5 === 0 ? 8 : 5}`}
              stroke="var(--ink)"
            />
          )}
        </For>
        <For each={[0, 10, 20, 30, 40, 50, 60, 70, 80]}>
          {(column) => (
            <text x={atColumn(column)} y="27.5">
              {column}
            </text>
          )}
        </For>
        <For each={props.controls.tabStops}>
          {(column) => (
            <path
              d={`M${atColumn(column) - 3} 36V33l3-4 3 4V36Z`}
              fill="var(--ribbon)"
              stroke="#f1e7cf"
              stroke-width="0.8"
            />
          )}
        </For>
      </svg>
      <MarginStops controls={props.controls} />
    </>
  );
}
