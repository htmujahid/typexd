import { For } from 'solid-js';
import Bell from './Bell';
import type { Controls } from './controls';
import Cylinder from './Cylinder';
import { FRAME, LEVER, MARGIN_ROD, SCALE } from './dimensions';
import Extrusion from './Extrusion';
import { bar, box, curve, planeStyle, type Point } from './geometry';
import Scale from './Scale';

const { width: WIDTH, front: FRONT, back: BACK, floor: FLOOR } = FRAME;
const CORNER = 26;
const SIDE = 24;
const BASE = 24;
const POST = 22;
const RAIL_TOP = 203;
const SIDES = [-1, 1].map((side) => side * (WIDTH / 2 - SIDE / 2));

const at = (height: number) => FLOOR + height;

const BASE_RINGS = [
  { height: 3, inset: 0 },
  { height: 11, inset: 0 },
  { height: BASE - 5, inset: 0 },
  { height: BASE - 2.5, inset: 1 },
  { height: BASE - 1, inset: 2.5 },
  { height: BASE, inset: 4.5 },
];

const CORNER_STEPS = 10;
const cornerWalls = [-1, 1].flatMap((side) =>
  Array.from({ length: CORNER_STEPS }, (_, step) => {
    const angle = ((step + 0.5) / CORNER_STEPS) * 90;
    const radians = (angle * Math.PI) / 180;
    return {
      x: side * (WIDTH / 2 - CORNER + Math.sin(radians) * CORNER),
      z: FRONT - CORNER + Math.cos(radians) * CORNER,
      turn: side * angle,
      shade: 0.2 * (1 - Math.cos(radians)),
    };
  }),
);

const foot = (z: number): Point[] => [
  [z + 20, at(-9)],
  [z + 18, at(4)],
  [z - 18, at(4)],
  [z - 20, at(-9)],
];

function BaseRings(props: { part: 'front' | 'back' }) {
  const depth = (inset: number) =>
    (props.part === 'front' ? FRONT : -BACK) - inset;
  return (
    <For each={BASE_RINGS}>
      {(ring, index) => (
        <div
          class={[
            'base-ring',
            `base-${props.part}-ring`,
            {
              'base-ring-edge': index() === BASE_RINGS.length - 2,
              'base-ring-top': index() === BASE_RINGS.length - 1,
            },
          ]}
          style={{
            width: `${WIDTH - ring.inset * 2}px`,
            height: `${depth(ring.inset)}px`,
            transform: `translate3d(${ring.inset - WIDTH / 2}px, ${-at(ring.height)}px, ${props.part === 'front' ? 0 : BACK + ring.inset}px) rotateX(90deg)`,
          }}
        />
      )}
    </For>
  );
}

const ARM = bar(
  curve(
    [
      [300, at(BASE) - 3],
      [244, 4],
      [188, 44],
      [146, 106],
      [126, 170],
      [116, 236],
      [102, 294],
    ],
    7,
  ),
  POST,
).map(([z, y]): Point => [z, Math.max(y, at(BASE) - 1)]);

export function FrameBack(props: { rings: number }) {
  return (
    <>
      <BaseRings part="back" />
      <For each={SIDES}>
        {(x) => (
          <>
            <Extrusion
              profile={foot(-170)}
              width={SIDE}
              x={x}
              material="rubber"
            />
            <Extrusion
              profile={foot(292)}
              width={SIDE}
              x={x}
              material="rubber"
            />
            <Extrusion
              profile={box(FRONT - CORNER, BACK, at(BASE - 1), BASE - 5)}
              width={SIDE - 1}
              x={x}
              material="body"
            />
            <Extrusion
              profile={box(
                BACK + POST,
                BACK,
                RAIL_TOP - POST + 2,
                RAIL_TOP - POST - at(BASE) + 4,
              )}
              width={SIDE}
              x={x}
              rounded
              material="body"
            />
            <Extrusion
              profile={box(112, BACK, RAIL_TOP, POST)}
              width={SIDE}
              x={x}
              rounded
              material="body"
            />
            <Extrusion
              profile={box(
                LEVER.pivot[0] + 8,
                LEVER.pivot[0] - 8,
                LEVER.pivot[1] + 4,
                LEVER.pivot[1] + 4 - at(BASE),
              )}
              width={10}
              x={x * 0.97}
              material="body"
            />
          </>
        )}
      </For>
      <Extrusion
        profile={box(BACK + SIDE, BACK, at(BASE - 1), BASE - 5)}
        width={WIDTH - SIDE * 2}
        openEnds
        material="body"
      />
      <BaseRings part="front" />
      <div
        class="face material-body"
        style={planeStyle(
          [FRONT, at(3)],
          [FRONT, at(BASE - 4)],
          WIDTH - CORNER * 2,
        )}
      />
      <For each={cornerWalls}>
        {(wall) => (
          <div
            class="face material-body"
            style={{
              width: '6px',
              height: `${BASE - 8}px`,
              '--shading': `linear-gradient(rgb(0 0 0 / ${wall.shade}) 0 100%)`,
              transform: `translate3d(${wall.x - 3}px, ${5 - BASE - FLOOR}px, ${wall.z}px) rotateY(${wall.turn}deg)`,
            }}
          />
        )}
      </For>
      <Extrusion
        profile={box(-152, -172, RAIL_TOP, 8)}
        width={WIDTH - SIDE * 2}
        openEnds
        material="body"
      />
      <Cylinder
        center={[-112, 203]}
        radius={6}
        width={WIDTH - SIDE * 2}
        openEnds
        material="metal"
      />
      <Bell rings={props.rings} />
    </>
  );
}

export function FrameFront(props: { controls: Controls }) {
  return (
    <>
      <For each={SIDES}>
        {(x) => (
          <Extrusion
            profile={ARM}
            width={SIDE - 1}
            x={x}
            rounded
            material="body"
          />
        )}
      </For>

      <Cylinder
        center={[LEVER.pivot[0], LEVER.pivot[1] - 6]}
        radius={5}
        width={WIDTH - SIDE * 2}
        openEnds
        material="metal"
      />
      <Extrusion
        profile={[
          SCALE.front,
          SCALE.back,
          [SCALE.back[0] - 8, SCALE.back[1] - 3],
        ]}
        width={WIDTH - SIDE * 2}
        openEnds
        material="body"
      />
      <Scale controls={props.controls} />
      <Cylinder
        center={MARGIN_ROD}
        radius={5}
        width={WIDTH - SIDE * 2}
        openEnds
        material="metal"
      />
    </>
  );
}
