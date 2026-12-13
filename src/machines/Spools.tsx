import { For } from 'solid-js';
import { planeStyle } from './geometry';

interface Props {
  strokes: number;
}

const CENTER = { z: 60, y: 213 };
const RADIUS = 43;
const DEGREES_PER_STROKE = 7;

const disc = (radius: number, lift: number, x: number) =>
  planeStyle(
    [CENTER.z + radius * 0.97, CENTER.y + lift - radius * 0.22],
    [CENTER.z - radius * 0.97, CENTER.y + lift + radius * 0.22],
    radius * 2,
    x,
  );

const SPOOLS = [
  { x: -254, wound: 35 },
  { x: 254, wound: 25 },
];

export default function Spools(props: Props) {
  return (
    <For each={SPOOLS}>
      {(spool) => (
        <>
          <div
            class="spool-arm"
            style={planeStyle([66, 199], [55, 202], 130, spool.x * 1.2)}
          />
          <div class="spool-flange" style={disc(RADIUS, -9, spool.x)} />
          <div class="spool-ribbon" style={disc(spool.wound, -5, spool.x)} />
          <div class="spool-ribbon" style={disc(spool.wound, -1, spool.x)} />
          <div class="spool-top" style={disc(RADIUS, 3, spool.x)}>
            <svg
              viewBox="-43 -43 86 86"
              style={{
                transform: `rotate(${props.strokes * DEGREES_PER_STROKE}deg)`,
              }}
            >
              <path
                fill="url(#steel)"
                fill-rule="evenodd"
                stroke="#383939"
                d="M0-42A42 42 0 1 1 0 42 42 42 0 1 1 0-42ZM-6-35A35 35 0 0 0-33-13L-15-6A16 16 0 0 1-6-15ZM6-35V-15A16 16 0 0 1 15-6L33-13A35 35 0 0 0 6-35ZM-33 13A35 35 0 0 0-6 35V15A16 16 0 0 1-15 6ZM33 13 15 6A16 16 0 0 1 6 15V35A35 35 0 0 0 33 13Z"
              />
              <circle r="10" fill="#d3d4d2" stroke="#4a4a4a" />
              <path d="M-5-3 0-6 5-3V3L0 6-5 3Z" fill="#666664" />
              <circle r="2.4" fill="#191a1c" />
            </svg>
          </div>
        </>
      )}
    </For>
  );
}
