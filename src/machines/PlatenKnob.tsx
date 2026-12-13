import { PAGE_LINES } from '../typing/lines';
import { PLATEN } from './dimensions';
import { Knob } from './knob';
import Part from './Part';

interface Props {
  side: number;
  line: number;
  onRoll: (lines: number) => void;
}

const { center, width } = PLATEN;

export default function PlatenKnob(props: Props) {
  return (
    <Part
      class="platen-knob"
      name={props.side < 0 ? 'Left platen knob' : 'Right platen knob'}
      hint="Drag it up or down to roll the paper, or click its top or bottom half."
      style={{
        transform: `translate3d(${props.side * (width / 2 + 46) - 14}px, ${-center[1] - 36}px, ${center[0] + 22}px) rotateX(32deg)`,
      }}
      onPress={(event) => {
        const { top, height } = (
          event.currentTarget as Element
        ).getBoundingClientRect();
        const below = event.detail > 0 && event.clientY >= top + height / 2;
        props.onRoll(below ? -1 : 1);
      }}
      render={(part) => (
        <Knob
          {...part}
          axis="y"
          value={props.line + 1}
          min={1}
          max={PAGE_LINES}
          onTurn={props.onRoll}
        />
      )}
    />
  );
}
