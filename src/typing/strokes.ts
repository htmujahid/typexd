import { createSignal } from 'solid-js';
import type { Sound } from '../sound/sound';

export interface Strike {
  character: string;
  count: number;
}

export function createStrokes(onSound: (sound: Sound) => void) {
  const [strike, setStrike] = createSignal<Strike>({ character: '', count: 0 });
  const [returns, setReturns] = createSignal(0);
  const [rings, setRings] = createSignal(0);

  return {
    strike,
    returns,
    rings,
    type: (character: string) => {
      if (character === ' ') {
        onSound('space');
        return;
      }
      setStrike((last) => ({ character, count: last.count + 1 }));
      onSound('strike');
    },
    returnCarriage: () => {
      setReturns((count) => count + 1);
      onSound('return');
    },
    ring: () => {
      setRings((count) => count + 1);
      onSound('bell');
    },
  };
}
