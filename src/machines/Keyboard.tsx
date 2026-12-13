import { bindDrag, bindHold } from '@ui-sdk/core';
import { For, onSettled, Show } from 'solid-js';
import type { Controls } from './controls';
import { LEVER } from './dimensions';
import { planeStyle, type Point } from './geometry';
import { BANKS, placeKeys } from './key-places';
import type { Key } from './layout';

interface Props {
  pressed: readonly string[];
  controls: Controls;
}

const SPACE_BAR = { z: 317, y: 16, width: 396 };
const PRESS = 11;
const KEYS = placeKeys();

const leverHeight = (z: number) => LEVER.pivot[1] - (z - LEVER.pivot[0]) * 0.2;
const stemLength = (bank: number) => BANKS[bank].y - leverHeight(BANKS[bank].z);

const leverStyle = (
  from: { z: number; y: number },
  to: Point,
  width: number,
  x = 0,
) => {
  const front = leverHeight(from.z) - from.y;
  const back = to[1] - from.y;
  const tip = to === LEVER.rear ? 9 : 0;
  const rest = planeStyle([4, front], [to[0] - from.z, back], width, x);
  const down = planeStyle(
    [4, front - PRESS],
    [to[0] - from.z, back + tip],
    width,
    x,
  );
  return {
    width: rest.width,
    height: rest.height,
    'transform-origin': rest['transform-origin'],
    '--rest': rest.transform,
    '--tipped': down.transform,
  };
};

const hasOneLegend = (key: Key) =>
  key.base === key.shift || key.base.toUpperCase() === key.shift;

export default function Keyboard(props: Props) {
  let backspace!: HTMLElement;
  onSettled(() =>
    bindHold(backspace, {
      delay: 400,
      repeat: 90,
      keys: [],
      onHold: () => props.controls.onBackspaceHeld(),
    }),
  );

  const isPressed = (names: readonly string[]) =>
    names.some((name) => props.pressed.includes(name));

  const press = (name: string, event: PointerEvent) => {
    if (event.button !== 0) return;
    event.stopPropagation();
    props.controls.onKeyDown(name, event);
    bindDrag(event.currentTarget as HTMLElement, event, {
      onMove: () => {},
      onEnd: () => props.controls.onKeyUp(event),
    });
  };

  return (
    <div
      class="keyboard"
      role="img"
      aria-label="QWERTY keyboard"
      onMouseDown={(event) => event.preventDefault()}
      onClick={(event) => event.stopPropagation()}
    >
      <For each={KEYS}>
        {(placed) => {
          const { z, y } = BANKS[placed.bank];
          return (
            <div
              class={['key', { 'word-key': Boolean(placed.label) }]}
              ref={(element) => {
                if (placed.names[0] === 'Backspace') backspace = element;
              }}
              style={{
                transform: `translate3d(${placed.x}px, ${-y}px, ${z}px)`,
              }}
              onPointerDown={(event) => press(placed.names[0], event)}
              data-pressed={isPressed(placed.names) ? '' : undefined}
            >
              <span
                class="key-lever"
                style={leverStyle(
                  BANKS[placed.bank],
                  placed.key ? LEVER.rear : LEVER.pivot,
                  5,
                )}
              />
              <span
                class="key-stem"
                style={{ height: `${stemLength(placed.bank)}px` }}
              />
              <span class="key-cap">
                <Show
                  when={placed.key}
                  fallback={
                    <For each={placed.label}>
                      {(line) => <span>{line}</span>}
                    </For>
                  }
                >
                  {(key) => (
                    <>
                      <Show when={!hasOneLegend(key())}>
                        <span>{key().shift}</span>
                      </Show>
                      <span>
                        {hasOneLegend(key()) ? key().shift : key().base}
                      </span>
                    </>
                  )}
                </Show>
              </span>
            </div>
          );
        }}
      </For>
      <div
        class="key space-bar"
        style={{
          transform: `translate3d(0, ${-SPACE_BAR.y}px, ${SPACE_BAR.z}px)`,
        }}
        onPointerDown={(event) => press(' ', event)}
        data-pressed={isPressed([' ']) ? '' : undefined}
      >
        <For each={[-1, 1]}>
          {(side) => (
            <span
              class="key-lever"
              style={leverStyle(
                SPACE_BAR,
                LEVER.pivot,
                9,
                side * (SPACE_BAR.width / 2 - 26),
              )}
            />
          )}
        </For>
        <span
          class="space-front"
          style={planeStyle([13, -13], [11, 0], SPACE_BAR.width)}
        />
        <span
          class="space-top"
          style={planeStyle([11, 0], [-11, 5], SPACE_BAR.width)}
        />
      </div>
    </div>
  );
}
