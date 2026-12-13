export type Point = readonly [z: number, y: number];

export const CAMERA = (32 * Math.PI) / 180;
const LIGHT = { up: 0.82, front: 0.57 };

const SHINE_ANGLE = (Math.atan2(LIGHT.up, LIGHT.front) + CAMERA) / 2;

const angleOf = (front: Point, back: Point) =>
  Math.atan2(front[0] - back[0], back[1] - front[1]);

const round = (value: number) => Math.round(value * 100) / 100;

export function planeStyle(
  front: Point,
  back: Point,
  width: number,
  x = 0,
  overlap = 0,
) {
  const length = Math.hypot(front[0] - back[0], front[1] - back[1]);
  const height = length + overlap * 2;
  const top = [0, 1].map(
    (axis) => back[axis] + ((back[axis] - front[axis]) / length) * overlap,
  );
  return {
    width: `${width}px`,
    height: `${round(height)}px`,
    'transform-origin': '50% 0',
    transform: `translate3d(${round(x - width / 2)}px, ${round(-top[1])}px, ${round(top[0])}px) rotateX(${round((angleOf(front, back) * 180) / Math.PI)}deg)`,
  };
}

const shade = (light: number, angle: number) => {
  const shine = Math.max(0, Math.cos(angle - SHINE_ANGLE)) ** 40 * 0.3;
  const amount = light - 0.72;
  return amount > 0
    ? `rgb(255 255 255 / ${round(amount * 0.4 + shine)})`
    : `rgb(0 0 0 / ${round(Math.min(-amount * 0.6, 0.8))})`;
};

export interface Strip {
  front: Point;
  back: Point;
  shades: readonly [top: string, bottom: string];
  facesViewer: boolean;
}

export function buildStrips(profile: readonly Point[]): Strip[] {
  const segments = [...profile.slice(1), profile[0]].map((back, index) => {
    const front = profile[index];
    const angle = angleOf(front, back);
    return {
      front,
      back,
      angle,
      light: Math.sin(angle) * LIGHT.up + Math.cos(angle) * LIGHT.front,
      facing:
        Math.sin(angle) * Math.sin(CAMERA) + Math.cos(angle) * Math.cos(CAMERA),
    };
  });
  type Segment = (typeof segments)[number];
  const meet = (segment: Segment, other: Segment | undefined) =>
    other && Math.abs(segment.angle - other.angle) < 0.7
      ? shade(
          (segment.light + other.light) / 2,
          (segment.angle + other.angle) / 2,
        )
      : shade(segment.light, segment.angle);

  return segments.map((segment, index) => {
    const bottom = meet(segment, segments[index - 1]);
    const top = meet(segment, segments[index + 1]);
    return {
      front: segment.front,
      back: segment.back,
      shades: [top, bottom],
      facesViewer: segment.facing > -0.05,
    };
  });
}

const ROOM = 2;

export function sideStyle(profile: readonly Point[], x: number) {
  const depths = profile.map((point) => point[0]);
  const heights = profile.map((point) => point[1]);
  const front = Math.max(...depths);
  const top = Math.max(...heights);
  const points = profile.map(
    ([z, y]) => `${round(front - z + ROOM)}px ${round(top - y + ROOM)}px`,
  );
  return {
    width: `${round(front - Math.min(...depths) + ROOM * 2)}px`,
    height: `${round(top - Math.min(...heights) + ROOM * 2)}px`,
    'transform-origin': '0 0',
    transform: `translate3d(${x}px, ${round(-top - ROOM)}px, ${round(front + ROOM)}px) rotateY(90deg)`,
    'clip-path': `polygon(${points.join(', ')})`,
  };
}

export function circle(center: Point, radius: number, sides = 20): Point[] {
  return Array.from({ length: sides + 1 }, (_, index) => {
    const angle = -Math.PI / 2 + (index / sides) * Math.PI * 2;
    return [
      center[0] + Math.cos(angle) * radius,
      center[1] + Math.sin(angle) * radius,
    ];
  });
}

export const box = (
  front: number,
  back: number,
  top: number,
  height: number,
): Point[] => [
  [front, top - height],
  [front, top - 3],
  [front - 1, top - 1],
  [front - 3, top],
  [back, top],
  [back, top - height],
];

export function bar(path: readonly Point[], thickness: number): Point[] {
  const inner = path.map(([z, y], index): Point => {
    const from = path[Math.max(index - 1, 0)];
    const to = path[Math.min(index + 1, path.length - 1)];
    const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
    return [
      z - ((to[1] - from[1]) / length) * thickness,
      y - ((from[0] - to[0]) / length) * thickness,
    ];
  });
  return [...path, ...inner.toReversed()];
}

export function curve(points: readonly Point[], steps = 5): Point[] {
  const result: Point[] = [points[0]];
  for (let index = 0; index < points.length - 1; index++) {
    const a = points[Math.max(index - 1, 0)];
    const b = points[index];
    const c = points[index + 1];
    const d = points[Math.min(index + 2, points.length - 1)];
    for (let step = 1; step <= steps; step++) {
      const t = step / steps;
      const at = (axis: 0 | 1) =>
        0.5 *
        (2 * b[axis] +
          (c[axis] - a[axis]) * t +
          (2 * a[axis] - 5 * b[axis] + 4 * c[axis] - d[axis]) * t * t +
          (3 * b[axis] - a[axis] - 3 * c[axis] + d[axis]) * t * t * t);
      result.push([at(0), at(1)]);
    }
  }
  return result;
}
