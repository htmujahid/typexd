import { buildStrips, CAMERA, type Point } from './geometry';

type Place = readonly [x: number, y: number];
type Solid = readonly [x: number, y: number, z: number];
type Stop = readonly [offset: number, color: string];

interface Fade {
  from: Place;
  to: Place;
  stops: readonly Stop[];
}

export interface Shape {
  path: string;
  paints: readonly (string | Fade)[];
}

const EYE = { distance: 2400, height: 120 };
const OVERLAP = 1;

export const BODY = 'var(--body)';
export const RUBBER = '#1b1a18';

const METAL: readonly Stop[] = [
  [0, '#6d6961'],
  [0.22, '#faf7f0'],
  [0.42, '#b7b3aa'],
  [0.8, '#5d5952'],
  [1, '#918d84'],
];
const ROUNDED: readonly Stop[] = [
  [0, 'rgb(0 0 0 / 0.5)'],
  [0.24, 'rgb(255 255 255 / 0.22)'],
  [0.48, 'rgb(255 255 255 / 0)'],
  [0.5, 'rgb(0 0 0 / 0)'],
  [0.7, 'rgb(0 0 0 / 0.12)'],
  [1, 'rgb(0 0 0 / 0.5)'],
];
const SIDE: readonly Stop[] = [
  [0, 'rgb(255 255 255 / 0.08)'],
  [0.14, 'rgb(0 0 0 / 0)'],
  [0.75, 'rgb(0 0 0 / 0.4)'],
];

const round = (value: number) => Math.round(value * 100) / 100;

const project = ([x, y, z]: Solid): Place => {
  const down = z * Math.sin(CAMERA) - y * Math.cos(CAMERA);
  const near = z * Math.cos(CAMERA) + y * Math.sin(CAMERA);
  const size = EYE.distance / (EYE.distance - near);
  return [round(x * size), round((down + EYE.height) * size - EYE.height)];
};

const middle = (a: Place, b: Place): Place => [
  (a[0] + b[0]) / 2,
  (a[1] + b[1]) / 2,
];

export const polygon = (corners: readonly Solid[], paint: string): Shape => ({
  path: `M${corners.map((corner) => project(corner).join(' ')).join('L')}Z`,
  paints: [paint],
});

function square(start: Place, end: Place, top: Place, bottom: Place): Place {
  const lean = [bottom[0] - top[0], bottom[1] - top[1]];
  const reach =
    ((end[0] - start[0]) * lean[1] - (end[1] - start[1]) * lean[0]) /
    (lean[0] ** 2 + lean[1] ** 2);
  return [start[0] + lean[1] * reach, start[1] - lean[0] * reach];
}

function strip(
  front: Point,
  back: Point,
  width: number,
  x: number,
  overlap: number,
) {
  const length = Math.hypot(back[0] - front[0], back[1] - front[1]);
  const along = [0, 1].map((axis) => (back[axis] - front[axis]) / length);
  const [left, right] = [x - width / 2, x + width / 2];
  const at = (side: number, [z, y]: Point, by: number): Solid => [
    side,
    y + along[1] * by,
    z + along[0] * by,
  ];
  const corners = [
    at(left, back, overlap),
    at(right, back, overlap),
    at(right, front, -overlap),
    at(left, front, -overlap),
  ];
  const places = corners.map(project);
  const top = middle(places[0], places[1]);
  const bottom = middle(places[2], places[3]);
  const start = middle(places[0], places[3]);
  const end = middle(places[1], places[2]);
  return { corners, top, bottom, start, end: square(start, end, top, bottom) };
}

interface Bar {
  profile: readonly Point[];
  width: number;
  x?: number;
  paint?: string;
  rounded?: boolean;
  openEnds?: boolean;
}

export function extrude(bar: Bar): Shape[] {
  const { profile, width, x = 0, paint = BODY } = bar;
  const strips = buildStrips(profile)
    .filter((item) => item.facesViewer)
    .map(({ front, back, shades }): Shape => {
      const { corners, top, bottom, start, end } = strip(
        front,
        back,
        width,
        x,
        OVERLAP,
      );
      const shading: Fade = {
        from: top,
        to: bottom,
        stops: [
          [0, shades[0]],
          [1, shades[1]],
        ],
      };
      const across: Fade = { from: start, to: end, stops: ROUNDED };
      return {
        ...polygon(corners, paint),
        paints: bar.rounded ? [paint, shading, across] : [paint, shading],
      };
    });
  if (bar.openEnds) return strips;

  const inner = x - (Math.sign(x) * width) / 2;
  const depths = profile.map(([z]) => z);
  const height = profile.reduce((sum, [, y]) => sum + y, 0) / profile.length;
  const end = polygon(
    profile.map(([z, y]): Solid => [inner, y, z]),
    paint,
  );
  const shading: Fade = {
    from: project([inner, height, Math.max(...depths)]),
    to: project([inner, height, Math.min(...depths)]),
    stops: SIDE,
  };
  return [{ ...end, paints: [paint, shading] }, ...strips];
}

export function rod(center: Point, radius: number, width: number): Shape {
  const forward = radius / 2;
  const edge = (side: number): Point => [
    center[0] + Math.cos(CAMERA) * forward - side * Math.sin(CAMERA) * radius,
    center[1] + Math.sin(CAMERA) * forward + side * Math.cos(CAMERA) * radius,
  ];
  const { corners, top, bottom } = strip(edge(-1), edge(1), width, 0, 0);
  return {
    ...polygon(corners, BODY),
    paints: [{ from: top, to: bottom, stops: METAL }],
  };
}
