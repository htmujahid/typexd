import { PAPER_COLUMNS } from '../typing/lines';
import { CAMERA, type Point } from './geometry';

export const CHARACTER_WIDTH = 7.8;
export const LINE_HEIGHT = 13;
export const CENTER_COLUMN = (PAPER_COLUMNS - 1) / 2;

export const FRAME = { width: 764, front: 340, back: -205, floor: -34 };

export const PLATEN = {
  center: [-68, 243] as Point,
  radius: 26,
  width: 686,
};

const reach = PLATEN.radius + 1.5;
export const TYPE_POINT: Point = [
  PLATEN.center[0] + Math.cos(CAMERA) * reach,
  PLATEN.center[1] + Math.sin(CAMERA) * reach,
];

export const BASKET = {
  spread: 122,
  length: 100,
  lean: 20,
  splay: 18,
};

export const LEVER = {
  pivot: [92, 50] as Point,
  rear: [18, 64] as Point,
  hold: 30,
};

export const SCALE = { front: [99, 259] as Point, back: [81, 290] as Point };
export const MARGIN_ROD: Point = [113, 257];

export const ringPlace = (forward: number) =>
  `translate3d(0, ${-TYPE_POINT[1]}px, ${TYPE_POINT[0]}px) rotateX(${BASKET.lean}deg) translateZ(${forward}px)`;
