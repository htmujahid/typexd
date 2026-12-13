import { createSignal, onSettled } from 'solid-js';
import WritingStatus from './components/WritingStatus';
import type { Controls, Margins, Spacing } from './machines/controls';
import Machine from './machines/Machine';
import { playSound } from './sound/sound';
import type { Ink } from './typing/cells';
import { useKeys } from './typing/use-keys';
import { createWriting } from './typing/writing';

export default function App() {
  let input!: HTMLTextAreaElement;
  const [ink, setInk] = createSignal<Ink>('black');
  const [margins, setMargins] = createSignal<Margins>({ left: 10, right: 72 });
  const [spacing, setSpacing] = createSignal<Spacing>(1);
  const [focused, setFocused] = createSignal(false);

  const writing = createWriting({ ink, margins, spacing, onSound: playSound });
  const keys = useKeys({
    onText: writing.pressKey,
    onEnter: writing.carriageReturn,
    onTab: writing.tab,
    onRoll: writing.roll,
    onMove: writing.move,
    onShift: () => playSound('shift'),
    onMarginRelease: writing.holdMarginRelease,
  });

  const focusInput = () => input.focus({ preventScroll: true });

  onSettled(() => {
    focusInput();
    const onKeyDown = (event: KeyboardEvent) => {
      if (document.activeElement !== document.body) return;
      if (event.key.length === 1 && !event.ctrlKey && !event.metaKey) {
        focusInput();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  });

  const controls: Controls = {
    get ink() {
      return ink();
    },
    get margins() {
      return margins();
    },
    get tabStops() {
      return writing.tabStops();
    },
    get spacing() {
      return spacing();
    },
    get marginReleased() {
      return writing.marginReleased();
    },
    get shifted() {
      return keys.shifted();
    },
    onInkChange: (value) => {
      setInk(value);
      playSound('click');
    },
    onMarginsChange: setMargins,
    onSpacingChange: (value) => {
      setSpacing(value);
      playSound('click');
    },
    onKeyDown: (name, event) => {
      if (event.pointerType === 'mouse') focusInput();
      keys.pressDrawnKey(name, event);
    },
    onKeyUp: keys.releaseDrawnKey,
    onBackspaceHeld: () => writing.move('left'),
    onReturn: writing.carriageReturn,
    onRoll: writing.roll,
    onMoveTo: writing.moveTo,
    onMarginRelease: writing.toggleMarginRelease,
    onTabSet: writing.setTab,
    onTabClear: writing.clearTab,
    onPaperRelease: writing.takeOutPaper,
    onFreeBars: () => {
      writing.freeBars();
      focusInput();
    },
  };

  return (
    <div class="page">
      <h1>typexd</h1>
      <main class="page-main">
        <WritingStatus writing={writing} focused={focused()} />
        <textarea
          class="typing-input"
          aria-label="Write on the page"
          inputmode="none"
          autocapitalize="off"
          autocomplete="off"
          autocorrect="off"
          spellcheck="false"
          ref={input}
          value=" "
          onKeyDown={keys.onKeyDown}
          onKeyUp={keys.onKeyUp}
          onInput={keys.onInput}
          onCompositionStart={keys.onCompositionStart}
          onCompositionEnd={keys.onCompositionEnd}
          onCopy={(event) => {
            event.preventDefault();
            event.clipboardData?.setData('text/plain', writing.text());
          }}
          onFocus={() => setFocused(true)}
          onBlur={() => {
            setFocused(false);
            keys.release();
          }}
        />
        <div
          onClick={(event) => {
            if (event.detail > 0) focusInput();
          }}
        >
          <Machine
            paper={writing.paper()}
            strike={writing.strike()}
            returns={writing.returns()}
            rings={writing.rings()}
            sheet={writing.sheet()}
            controls={controls}
            jam={writing.jam()}
            pressed={[...keys.pressed(), ...(writing.jam() ?? [])]}
          />
        </div>
      </main>
    </div>
  );
}
