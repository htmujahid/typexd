import { createSignal } from 'solid-js';
import { toShifted } from '../machines/layout';
import type { Move } from './writing';

interface Handlers {
  onText: (text: string, at?: number) => void;
  onEnter: () => void;
  onTab: () => void;
  onRoll: (lines: number) => void;
  onMove: (move: Move) => void;
  onShift: () => void;
  onMarginRelease: (down: boolean) => void;
}

const moves: Record<string, readonly [plain: Move, withCtrl: Move]> = {
  ArrowLeft: ['left', 'word-left'],
  ArrowRight: ['right', 'word-right'],
  Home: ['line-start', 'page-start'],
  End: ['line-end', 'page-end'],
};
const rolls: Record<string, number> = {
  ArrowUp: -1,
  PageUp: -1,
  ArrowDown: 1,
  PageDown: 1,
};

export function useKeys(handlers: Handlers) {
  const [held, setHeld] = createSignal<Record<string, string>>({});
  const [capsOn, setCapsOn] = createSignal(false);
  const [shiftOnce, setShiftOnce] = createSignal(false);
  const [shiftLocked, setShiftLocked] = createSignal(false);
  let tabLeaves = false;
  let typedWhileComposing = false;

  const hold = (source: string, name: string) =>
    setHeld((keys) => ({ ...keys, [source]: name }));
  const letGo = (source: string) =>
    setHeld((keys) =>
      Object.fromEntries(
        Object.entries(keys).filter(([key]) => key !== source),
      ),
    );

  const send = (character: string, at: number) => {
    typedWhileComposing = true;
    const shift = shiftOnce() !== shiftLocked();
    setShiftOnce(false);
    handlers.onText(shift ? toShifted(character) : character, at);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    hold(event.code, event.key);
    setCapsOn(event.getModifierState('CapsLock'));
    const typesCharacter = event.getModifierState('AltGraph');
    const command = (event.ctrlKey || event.metaKey) && !typesCharacter;

    const leaves = event.key === 'Tab' && tabLeaves;
    if (event.key !== 'Shift') tabLeaves = event.key === 'Escape';

    if (leaves) return;
    if (event.key === 'Backspace') {
      event.preventDefault();
      handlers.onMove(event.ctrlKey ? 'word-left' : 'left');
    } else if (event.key === 'Enter') {
      event.preventDefault();
      if (!event.repeat) handlers.onEnter();
    } else if (event.key === 'Alt') {
      event.preventDefault();
      if (!event.repeat) handlers.onMarginRelease(true);
    } else if (event.key === 'Shift') {
      if (!event.repeat) handlers.onShift();
    } else if (event.key === 'Tab' && !event.shiftKey && !command) {
      event.preventDefault();
      handlers.onTab();
    } else if (event.key in moves) {
      event.preventDefault();
      handlers.onMove(moves[event.key][command ? 1 : 0]);
    } else if (event.key in rolls) {
      event.preventDefault();
      handlers.onRoll(rolls[event.key]);
    } else if (Array.from(event.key).length === 1 && !command) {
      event.preventDefault();
      if (!event.repeat) send(event.key, event.timeStamp);
    }
  };

  const pressDrawnKey = (name: string, event: PointerEvent) => {
    switch (name) {
      case 'Shift':
        setShiftOnce((on) => !on);
        handlers.onShift();
        return;
      case 'CapsLock':
        setShiftLocked((on) => !on);
        handlers.onShift();
        return;
      case 'Tab':
        handlers.onTab();
        break;
      case 'Backspace':
        handlers.onMove('left');
        break;
      default:
        send(name, event.timeStamp);
    }
    hold(`pointer-${event.pointerId}`, name);
  };

  const releaseDrawnKey = (event: PointerEvent) =>
    letGo(`pointer-${event.pointerId}`);

  const onInput = (
    event: InputEvent & { currentTarget: HTMLTextAreaElement },
  ) => {
    if (event.isComposing) return;
    if (event.inputType === 'deleteContentBackward') handlers.onMove('left');
    else if (event.inputType === 'insertLineBreak') handlers.onEnter();
    else if (event.data) {
      typedWhileComposing = true;
      handlers.onText(event.data);
    }
    event.currentTarget.value = ' ';
  };

  const onCompositionEnd = (
    event: CompositionEvent & { currentTarget: HTMLTextAreaElement },
  ) => {
    if (event.data && !typedWhileComposing) handlers.onText(event.data);
    event.currentTarget.value = ' ';
  };

  const pressed = () => [
    ...Object.values(held()),
    ...(shiftOnce() ? ['Shift'] : []),
    ...(shiftLocked() || capsOn() ? ['CapsLock'] : []),
  ];

  return {
    pressed,
    shifted: () =>
      pressed().includes('Shift') || pressed().includes('CapsLock'),
    release: () => {
      setHeld({});
      handlers.onMarginRelease(false);
    },
    pressDrawnKey,
    releaseDrawnKey,
    onKeyDown,
    onKeyUp: (event: KeyboardEvent) => {
      if (event.key === 'Alt') {
        event.preventDefault();
        handlers.onMarginRelease(false);
      }
      letGo(event.code);
    },
    onInput,
    onCompositionStart: () => {
      typedWhileComposing = false;
    },
    onCompositionEnd,
  };
}
