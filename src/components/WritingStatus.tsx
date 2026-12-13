import { Match, Switch } from 'solid-js';
import type { Writing } from '../typing/writing';

interface Props {
  writing: Writing;
  focused: boolean;
}

function SmallScreenHint() {
  return (
    <span class="small-screen">
      Tap the keys to write. Backspace only steps back, so type x over a
      mistake. For smoother typing, use a larger screen.
    </span>
  );
}

export default function WritingStatus(props: Props) {
  return (
    <p class="status-line">
      <Switch>
        <Match when={props.writing.jam()}>
          Two keys went down at once and their type bars jammed. Click the bars,
          or press Alt, to free them.
        </Match>
        <Match when={props.writing.atEdge()}>
          End of the line. Press Enter or the return lever for a new one, or the
          margin release (Alt) to go past it.
        </Match>
        <Match when={props.writing.sheet() !== 'in'}>
          No paper in the machine. Turn the platen knob up, or press the Down
          arrow, to roll in a new sheet.
        </Match>
        <Match when={!props.focused}>
          <SmallScreenHint />
          <span class="large-screen">
            Press the typewriter's keys, or click its paper to use your
            keyboard.
          </span>
        </Match>
        <Match when={props.writing.atPageEnd()}>
          Last line of the page. The paper release, on the right, takes the
          sheet out.
        </Match>
        <Match when={props.writing.isEmpty()}>
          <SmallScreenHint />
          <span class="large-screen">
            Write anything, and press Enter when the bell rings. Backspace only
            steps back: type x over a mistake, or the same letter for bold.
            Escape, then Tab, reaches the typewriter's parts.
          </span>
        </Match>
        <Match when={props.writing.isOverPage()}>
          Typing over the page. x crosses out, the same letter makes it bold, _
          underlines, and Ctrl+End goes back to the end.
        </Match>
      </Switch>
    </p>
  );
}
