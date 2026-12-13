import type { ComponentProps } from '@solidjs/web';
import { Radio, RadioGroup } from '@ui-sdk/solid/radio';
import { Toggle } from '@ui-sdk/solid/toggle';
import { For } from 'solid-js';
import type { Ink } from '../typing/cells';
import type { Controls } from './controls';
import { BASKET, ringPlace } from './dimensions';
import Part from './Part';
import Screw from './Screw';

const radians = (BASKET.splay * Math.PI) / 180;
const FORWARD = BASKET.length * Math.cos(radians) + 8;

interface Props {
  controls: Controls;
}

const SELECTOR_KEYS = [
  { ink: 'black', name: 'Black ribbon', hint: 'Types in black.', x: -30 },
  { ink: 'red', name: 'Red ribbon', hint: 'Types in red.', x: 30 },
] as const;

interface PushButtonProps {
  x: number;
  name: string;
  hint: string;
  pressed?: boolean;
  render?: ComponentProps<typeof Part>['render'];
  onPress?: () => void;
}

function PushButton(props: PushButtonProps) {
  return (
    <div
      class="plate-fitting"
      style={{
        transform: `${ringPlace(FORWARD + 1)} translate(${props.x}px, 148px)`,
      }}
    >
      <For each={[0, 5, 10]}>
        {(depth) => (
          <span
            class="push-button"
            style={{
              transform: `translateZ(${props.pressed ? depth / 2 : depth}px)`,
            }}
          />
        )}
      </For>
      <Part
        class="push-button push-button-top"
        name={props.name}
        hint={props.hint}
        style={{ transform: `translateZ(${props.pressed ? 7 : 14}px)` }}
        render={props.render}
        onPress={props.onPress}
      />
    </div>
  );
}

export default function ControlBar(props: Props) {
  return (
    <>
      <svg
        class="control-bar"
        viewBox="-366 136 732 24"
        style={{ transform: `${ringPlace(FORWARD)} translate(-366px, 136px)` }}
      >
        <linearGradient id="bar-paint" x2="0" y2="1">
          <stop offset="0" stop-color="#6a665f" />
          <stop offset="0.14" stop-color="#2b2926" />
          <stop offset="0.75" stop-color="#171614" />
          <stop offset="1" stop-color="#090908" />
        </linearGradient>
        <rect
          x="-362"
          y="136"
          width="724"
          height="24"
          rx="3"
          fill="url(#bar-paint)"
        />
        <Screw x={-338} y={148} turn={35} radius={4.4} />
        <Screw x={338} y={148} turn={-20} radius={4.4} />
        <text x="-198" y="151.5">
          MARGIN RELEASE
        </text>
        <text x="-64" y="151.5">
          TAB SET
        </text>
        <text x="62" y="151.5">
          TAB CLEAR
        </text>
        <text x="200" y="151.5">
          RIBBON
        </text>
      </svg>

      <RadioGroup<Ink>
        class="plate-fitting"
        aria-label="Ribbon"
        value={props.controls.ink}
        onValueChange={(ink) => ink && props.controls.onInkChange(ink)}
        style={{
          transform: `${ringPlace(FORWARD + 1)} translate(264px, 148px)`,
        }}
      >
        <span
          class="selector-arm"
          style={{
            transform: `rotate(${props.controls.ink === 'black' ? -9 : 9}deg)`,
          }}
        />
        <For each={SELECTOR_KEYS}>
          {(key) => (
            <Part
              class="selector-key"
              name={key.name}
              hint={key.hint}
              style={{
                transform: `translate3d(${key.x}px, ${key.ink === props.controls.ink ? 5 : -5}px, 16px) rotateX(38deg)`,
              }}
              render={(part) => (
                <Radio {...part} value={key.ink}>
                  <i data-ink={key.ink} />
                </Radio>
              )}
            />
          )}
        </For>
      </RadioGroup>

      <PushButton
        x={-264}
        name="Margin release"
        hint="Click to lift the margins for this line, or hold Alt."
        pressed={props.controls.marginReleased}
        render={(part) => (
          <Toggle
            {...part}
            pressed={props.controls.marginReleased}
            onPressedChange={(_, details) => {
              if (!props.controls.onMarginRelease()) details.cancel();
            }}
          />
        )}
      />
      <PushButton
        x={-104}
        name="Tab set"
        hint="Makes Tab stop at this column."
        onPress={props.controls.onTabSet}
      />
      <PushButton
        x={14}
        name="Tab clear"
        hint="Takes away the tab stop at this column."
        onPress={props.controls.onTabClear}
      />
    </>
  );
}
