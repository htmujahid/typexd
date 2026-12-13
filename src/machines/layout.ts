export interface Key {
  base: string;
  shift: string;
}

const BASE = ['`1234567890-=', 'qwertyuiop[]\\', "asdfghjkl;'", 'zxcvbnm,./'];
const SHIFT = ['~!@#$%^&*()_+', 'QWERTYUIOP{}|', 'ASDFGHJKL:"', 'ZXCVBNM<>?'];

export const KEY_ROWS: readonly (readonly Key[])[] = BASE.map((row, index) =>
  Array.from(row, (base, column) => ({ base, shift: SHIFT[index][column] })),
);

export const toShifted = (character: string) =>
  KEY_ROWS.flat().find((key) => key.base === character)?.shift ?? character;
