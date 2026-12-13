import { bindDrag, definePrimitive, dragThreshold } from '@ui-sdk/core';
import { stepBy, stepFromKey } from '@ui-sdk/core/number';
import { createParts } from '@ui-sdk/solid/primitive';

interface Options {
  value: number;
  min: number;
  max: number;
  axis: 'x' | 'y';
  onTurn: (steps: number) => void;
}

const DRAG_STEP = 12;
const WHEEL_STEP = 50;

const knob = definePrimitive({
  name: 'knob',
  options: {
    value: 'number',
    min: 'number',
    max: 'number',
    axis: 'string',
    onTurn: 'callback',
  },
  state: ({ value, min, max }: Options) => ({ value, min, max }),
  sync: ({ value, min, max }) => ({ value, min, max }),
  api: (context) => {
    let stop: (() => void) | undefined;
    let scrolled = 0;
    const turn = (steps: number) => {
      if (steps) context.options().onTurn(steps);
    };
    context.onDestroy(() => stop?.());

    return {
      turn,
      grab(event: PointerEvent, element: HTMLElement) {
        if (event.button !== 0) return;
        stop?.();
        let turned = 0;
        stop = bindDrag(element, event, {
          threshold: dragThreshold,
          onMove: ({ x, y }) => {
            const distance =
              context.options().axis === 'x'
                ? x - event.clientX
                : event.clientY - y;
            const steps = Math.trunc(distance / DRAG_STEP);
            turn(steps - turned);
            turned = steps;
          },
          onEnd: () => {},
        });
      },
      scroll(event: WheelEvent) {
        event.preventDefault();
        scrolled += event.deltaY;
        if (Math.abs(scrolled) < WHEEL_STEP) return;
        turn(Math.sign(scrolled));
        scrolled = 0;
      },
      step(event: KeyboardEvent) {
        const move = stepFromKey(event);
        if (!move) return;
        event.preventDefault();
        const { value, min, max } = context.store.get();
        turn(stepBy(value, move, { min, max, step: 1 }) - value);
      },
    };
  },
  slots: (slot) => ({
    root: slot({
      role: 'spinbutton',
      focus: 'native',
      keys: [
        'ArrowUp',
        'ArrowDown',
        'ArrowLeft',
        'ArrowRight',
        'PageUp',
        'PageDown',
        'Home',
        'End',
      ],
      attrs: (state) => ({
        type: 'button',
        'aria-valuenow': String(state.value),
        'aria-valuemin': String(state.min),
        'aria-valuemax': String(state.max),
      }),
      on: {
        pointerdown: (event, { el, api }) => api.grab(event, el!),
        wheel: (event, { api }) => api.scroll(event),
        keydown: (event, { api }) => api.step(event),
      },
    }),
  }),
  agent: { actions: ['turn'] },
});

export const { Root: Knob } = createParts(knob, { root: 'button' });
