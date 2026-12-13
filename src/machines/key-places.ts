import { BASKET, LEVER, TYPE_POINT } from './dimensions';
import { KEY_ROWS, type Key } from './layout';

const UNIT = 44;
const COLUMNS = 15;
export const BANKS = [
  { z: 142, y: 96 },
  { z: 187, y: 77 },
  { z: 232, y: 58 },
  { z: 277, y: 39 },
];

export interface PlacedKey {
  x: number;
  bank: number;
  names: readonly string[];
  key?: Key;
  label?: readonly string[];
}

const across = (column: number) => (column - COLUMNS / 2) * UNIT;

export function placeKeys(): PlacedKey[] {
  const starts = [0, 1.5, 1.75, 2.25];
  const word = (
    column: number,
    bank: number,
    name: string,
    ...label: string[]
  ) => ({ x: across(column), bank, names: [name], label });
  return [
    ...KEY_ROWS.flatMap((row, bank) =>
      row.map((key, index) => ({
        x: across(starts[bank] + index + 0.5),
        bank,
        names: [key.base, key.shift],
        key,
      })),
    ),
    word(13.85, 0, 'Backspace', 'back', 'space'),
    word(0.8, 1, 'Tab', 'tab'),
    word(0.95, 2, 'CapsLock', 'shift', 'lock'),
    word(1.2, 3, 'Shift', 'shift', 'key'),
    word(13.6, 3, 'Shift', 'shift', 'key'),
  ];
}

export interface Train {
  key: Key;
  x: number;
  angle: number;
}

export function buildTrains(): Train[] {
  const typing = placeKeys()
    .flatMap(({ key, x }) => (key ? [{ key, x }] : []))
    .sort((a, b) => a.x - b.x);
  return typing.map((item, bar) => ({
    ...item,
    angle: (0.5 - bar / (typing.length - 1)) * BASKET.spread,
  }));
}

export const findTrain = (trains: readonly Train[], character: string) =>
  trains.findIndex(
    ({ key }) => key.base === character || key.shift === character,
  );

const radians = (degrees: number) => (degrees * Math.PI) / 180;
const lean = radians(BASKET.lean);
const splay = radians(BASKET.splay);
const HOLD = {
  radius: BASKET.length + Math.sin(splay) * LEVER.hold,
  forward: Math.cos(splay) * LEVER.hold,
};

export const holdPoint = ({ angle }: Train) => ({
  x: -Math.sin(radians(angle)) * HOLD.radius,
  y:
    TYPE_POINT[1] -
    Math.cos(radians(angle)) * HOLD.radius * Math.cos(lean) +
    HOLD.forward * Math.sin(lean),
});
