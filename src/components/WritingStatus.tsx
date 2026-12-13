import { Match, Switch } from 'solid-js';
import type { Writing } from '../typing/writing';

interface Props {
  writing: Writing;
  focused: boolean;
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
          Press the typewriter's keys, or click its paper to use your keyboard.
        </Match>
        <Match when={props.writing.atPageEnd()}>
          Last line of the page. The paper release, on the right, takes the
          sheet out.
        </Match>
        <Match when={props.writing.isEmpty()}>
          Write anything, and press Enter when the bell rings. Backspace only
          steps back: type x over a mistake, or the same letter for bold.
          Escape, then Tab, reaches the typewriter's parts.
        </Match>
        <Match when={props.writing.isOverPage()}>
          Typing over the page. x crosses out, the same letter makes it bold, _
          underlines, and Ctrl+End goes back to the end.
        </Match>
      </Switch>
    </p>
  );
}
