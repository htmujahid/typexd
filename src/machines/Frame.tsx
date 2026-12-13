import Bell from './Bell';
import { FRAME, LEVER, MARGIN_ROD, SCALE } from './dimensions';
import { BODY, extrude, polygon, rod, RUBBER, type Shape } from './flat';
import FlatDrawing from './FlatDrawing';
import { bar, box, curve, type Point } from './geometry';

const { width: WIDTH, front: FRONT, back: BACK, floor: FLOOR } = FRAME;
const CORNER = 26;
const SIDE = 24;
const BASE = 24;
const POST = 22;
const RAIL_TOP = 203;
const SIDES = [-1, 1].map((side) => side * (WIDTH / 2 - SIDE / 2));

const at = (height: number) => FLOOR + height;

const RING_DEPTH = 90;
const BASE_RINGS = [
  { height: 3, inset: 0 },
  { height: 11, inset: 0 },
  { height: BASE - 5, inset: 0 },
  { height: BASE - 2.5, inset: 1 },
  { height: BASE - 1, inset: 2.5 },
  { height: BASE, inset: 4.5 },
];

const foot = (z: number): Point[] => [
  [z + 20, at(-9)],
  [z + 18, at(4)],
  [z - 18, at(4)],
  [z - 20, at(-9)],
];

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
    4,
  ),
  POST,
).map(([z, y]): Point => [z, Math.max(y, at(BASE) - 1)]);

const CORNER_STEPS = 10;
const ARC = Array.from(
  { length: CORNER_STEPS + 1 },
  (_, step) => ((step / CORNER_STEPS) * Math.PI) / 2,
);

const cornerWalls = [-1, 1].flatMap((side) =>
  ARC.slice(1).flatMap((to, step) => {
    const from = ARC[step];
    const edge = (angle: number, height: number) =>
      [
        side * (WIDTH / 2 - CORNER + Math.sin(angle) * CORNER),
        at(height),
        FRONT - CORNER + Math.cos(angle) * CORNER,
      ] as const;
    const corners = [
      edge(from, BASE - 4),
      edge(to, BASE - 4),
      edge(to, 3),
      edge(from, 3),
    ];
    const shade = 0.2 * (1 - Math.cos((from + to) / 2));
    return [
      polygon(corners, BODY),
      polygon(corners, `rgb(0 0 0 / ${shade.toFixed(3)})`),
    ];
  }),
);

const baseRings = BASE_RINGS.map(({ height, inset }, index) => {
  const reach = WIDTH / 2 - inset;
  const front = FRONT - inset;
  const back = FRONT - RING_DEPTH;
  const corner = (side: number, angle: number) =>
    [
      side * (reach - CORNER + Math.sin(angle) * CORNER),
      at(height),
      front - CORNER + Math.cos(angle) * CORNER,
    ] as const;
  return polygon(
    [
      [-reach, at(height), back],
      ...ARC.toReversed().map((angle) => corner(-1, angle)),
      ...ARC.map((angle) => corner(1, angle)),
      [reach, at(height), back],
      [reach - SIDE, at(height), back],
      [reach - SIDE, at(height), front - SIDE],
      [SIDE - reach, at(height), front - SIDE],
      [SIDE - reach, at(height), back],
    ],
    index === BASE_RINGS.length - 1
      ? '#23211e'
      : index === BASE_RINGS.length - 2
        ? '#7d7971'
        : BODY,
  );
});

const BACK_SHAPES: readonly Shape[] = [
  ...SIDES.flatMap((x) => [
    ...extrude({ profile: foot(-170), width: SIDE, x, paint: RUBBER }),
    ...extrude({ profile: foot(292), width: SIDE, x, paint: RUBBER }),
  ]),
  ...extrude({
    profile: box(BACK + SIDE, BACK, at(BASE - 1), BASE - 5),
    width: WIDTH - SIDE * 2,
    openEnds: true,
  }),
  ...SIDES.flatMap((x) => [
    ...extrude({
      profile: box(
        BACK + POST,
        BACK,
        RAIL_TOP - POST + 2,
        RAIL_TOP - POST - at(BASE) + 4,
      ),
      width: SIDE,
      x,
      rounded: true,
    }),
    ...extrude({
      profile: box(FRONT - CORNER, BACK, at(BASE - 1), BASE - 5),
      width: SIDE - 1,
      x,
    }),
    ...extrude({
      profile: box(112, BACK, RAIL_TOP, POST),
      width: SIDE,
      x,
      rounded: true,
    }),
    ...extrude({
      profile: box(
        LEVER.pivot[0] + 8,
        LEVER.pivot[0] - 8,
        LEVER.pivot[1] + 4,
        LEVER.pivot[1] + 4 - at(BASE),
      ),
      width: 10,
      x: x * 0.97,
    }),
  ]),
  ...extrude({
    profile: box(-152, -172, RAIL_TOP, 8),
    width: WIDTH - SIDE * 2,
    openEnds: true,
  }),
  rod([-112, 203], 6, WIDTH - SIDE * 2),
  polygon(
    [
      [CORNER - WIDTH / 2, at(BASE - 4), FRONT],
      [WIDTH / 2 - CORNER, at(BASE - 4), FRONT],
      [WIDTH / 2 - CORNER, at(3), FRONT],
      [CORNER - WIDTH / 2, at(3), FRONT],
    ],
    BODY,
  ),
  ...cornerWalls,
  ...baseRings,
];

const FRONT_SHAPES: readonly Shape[] = [
  rod([LEVER.pivot[0], LEVER.pivot[1] - 6], 5, WIDTH - SIDE * 2),
  ...SIDES.flatMap((x) =>
    extrude({ profile: ARM, width: SIDE - 1, x, rounded: true }),
  ),
  ...extrude({
    profile: [SCALE.front, SCALE.back, [SCALE.back[0] - 8, SCALE.back[1] - 3]],
    width: WIDTH - SIDE * 2,
    openEnds: true,
  }),
  rod(MARGIN_ROD, 5, WIDTH - SIDE * 2),
];

export function FrameBack(props: { rings: number }) {
  return (
    <>
      <FlatDrawing name="frame-back" shapes={BACK_SHAPES} />
      <div class="machine-world">
        <Bell rings={props.rings} />
      </div>
    </>
  );
}

export function FrameFront() {
  return <FlatDrawing name="frame-front" shapes={FRONT_SHAPES} />;
}
