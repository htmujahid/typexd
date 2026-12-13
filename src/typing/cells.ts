export type Ink = 'black' | 'red';

export interface Cell {
  glyphs: string;
  struck: boolean;
  ink: Ink;
  overInks?: readonly Ink[];
}

export type Cells = readonly Cell[];

export const RETURN = '\n';
export const LINE_FEED = '\v';
export const MARGIN = '\t';

export const isReturn = (cell: Cell) => cell.glyphs === RETURN;

export const isLineFeed = (cell: Cell) => cell.glyphs === LINE_FEED;

const isBlank = (cell: Cell) => cell.glyphs === ' ' || cell.glyphs === MARGIN;
const isX = (glyph: string) => glyph.toLowerCase() === 'x';

const addGlyph = (
  cell: Cell,
  glyph: string,
  ink: Ink,
  struck: boolean,
): Cell => {
  const overInks = [
    ...(cell.overInks ??
      Array.from(cell.glyphs)
        .slice(1)
        .map(() => cell.ink)),
    ink,
  ];
  return {
    glyphs: cell.glyphs + glyph,
    struck,
    ink: cell.ink,
    ...(overInks.some((item) => item !== cell.ink) && { overInks }),
  };
};

export function strikeOver(cell: Cell, glyph: string, ink: Ink): Cell {
  if (glyph === ' ') return cell;
  if (isBlank(cell)) return { glyphs: glyph, struck: false, ink };
  const crossesOut = isX(glyph) && !/^[x_]+$/i.test(cell.glyphs);
  return addGlyph(cell, glyph, ink, cell.struck || crossesOut);
}

export function readCell(cell: Cell) {
  const glyphs = Array.from(cell.glyphs);
  return (
    glyphs.findLast((glyph) => /[\p{L}\p{N}]/u.test(glyph)) ??
    glyphs.find((glyph) => glyph !== '_') ??
    glyphs[0]
  );
}
