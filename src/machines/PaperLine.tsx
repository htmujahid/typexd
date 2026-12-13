import { For, Show } from 'solid-js';
import { MARGIN, type Cell } from '../typing/cells';

interface Props {
  cells: readonly Cell[];
}

const inkWeight = (column: number) => 0.82 + ((column * 7) % 5) * 0.045;

const drop = (glyph: string) => (((glyph.codePointAt(0) ?? 0) * 13) % 7) - 3;

const overstrikes = (cell: Cell) =>
  Array.from(cell.glyphs)
    .slice(1)
    .map((glyph, index) => ({
      glyph,
      ink: cell.overInks?.[index] ?? cell.ink,
    }));

const isBold = ({ glyphs, struck }: Cell) =>
  !struck && new Set(glyphs).size < Array.from(glyphs).length;

export default function PaperLine(props: Props) {
  return (
    <div class="paper-line">
      <For each={props.cells} keyed={false}>
        {(cell, column) => (
          <span
            class="cell"
            data-struck={cell().struck ? '' : undefined}
            data-ink={cell().ink}
            data-bold={isBold(cell()) ? '' : undefined}
            style={{
              '--ink-weight': String(inkWeight(column)),
              '--drop': `${drop(cell().glyphs) * 0.11}px`,
            }}
          >
            {cell().glyphs === MARGIN ? ' ' : cell().glyphs.slice(0, 1)}
            <Show when={cell().glyphs.length > 1}>
              <For each={overstrikes(cell())} keyed={false}>
                {(over) => (
                  <span class="overstrike" data-ink={over().ink}>
                    {over().glyph}
                  </span>
                )}
              </For>
            </Show>
          </span>
        )}
      </For>
    </div>
  );
}
