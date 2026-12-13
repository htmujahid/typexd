import type { JSX } from '@solidjs/web';
import { clamp } from '@ui-sdk/core/number';
import { createEffect, createMemo, For, Show } from 'solid-js';
import { PAGE_LINES, type Paper as PaperLayout } from '../typing/lines';
import type { Sheet } from '../typing/writing';
import { animate } from './animate';
import type { Controls } from './controls';
import {
  CENTER_COLUMN,
  CHARACTER_WIDTH,
  LINE_HEIGHT,
  PLATEN,
  SCALE,
  TYPE_POINT,
} from './dimensions';
import type { Spacing } from './controls';
import Cylinder from './Cylinder';
import Extrusion from './Extrusion';
import { curve, type Point } from './geometry';
import { Knob } from './knob';
import Paper, { PaperTail } from './Paper';
import Part from './Part';
import PlatenKnob from './PlatenKnob';
import Screw from './Screw';

interface Props {
  paper: PaperLayout;
}

interface CarriageProps extends Props {
  controls: Controls;
  sheet: Sheet;
  returns: number;
}

interface PaperProps extends Props {
  controls: Controls;
  sheet: Sheet;
}

interface TravelProps extends Props {
  shifted?: boolean;
  children: JSX.Element;
}

const { center, radius, width } = PLATEN;
const SIDES = [-1, 1];
const END = width / 2;

const END_PLATE: readonly Point[] = [
  [-24, 214],
  [-24, 250],
  ...curve(
    [
      [-30, 268],
      [-52, 284],
      [-84, 288],
      [-130, 278],
    ],
    2,
  ),
  [-146, 272],
  [-146, 214],
];

const SPACINGS: readonly { value: Spacing; turn: number }[] = [
  { value: 1, turn: -20 },
  { value: 2, turn: 0 },
  { value: 3, turn: 20 },
];

const TABLE_FRONT: Point = [-97, 262];
const TABLE_BACK: Point = [-126, 322];
const TAIL: Point = [-94, 262];
const TAIL_LEAN = 26.5;

function Travel(props: TravelProps) {
  const travel = () => (CENTER_COLUMN - props.paper.column) * CHARACTER_WIDTH;

  const trip = createMemo<{ line: number; returning: boolean }>((last) => ({
    line: props.paper.line,
    returning: last !== undefined && last.line !== props.paper.line,
  }));

  return (
    <div
      class="carriage"
      data-returning={trip().returning ? '' : undefined}
      data-shifted={props.shifted ? '' : undefined}
      style={{
        transform: `translateX(${travel()}px)`,
        '--rolled': `${-props.paper.line * LINE_HEIGHT}px`,
      }}
    >
      {props.children}
    </div>
  );
}

export function Carriage(props: CarriageProps) {
  let lever!: SVGGElement;

  createEffect(
    () => props.returns,
    (count) => {
      if (!count) return;
      animate(
        lever,
        {
          transform: ['rotate(0deg)', 'rotate(38deg)', 'rotate(0deg)'],
          offset: [0, 0.45, 1],
        },
        { duration: 340, easing: 'ease-in-out' },
      );
    },
  );

  const turnSpacer = (steps: number) => {
    const { spacing, onSpacingChange } = props.controls;
    const next = clamp(spacing + steps, 1, 3) as Spacing;
    if (next !== spacing) onSpacingChange(next);
  };

  return (
    <Travel paper={props.paper} shifted={props.controls.shifted}>
      <div
        class="paper-place"
        style={{
          transform: `translate3d(0, ${-TAIL[1]}px, ${TAIL[0]}px) rotateX(${TAIL_LEAN}deg)`,
        }}
      >
        <div class="paper-support" />
        <Show when={props.sheet !== 'out'}>
          <PaperTail
            line={props.sheet === 'in' ? props.paper.line : PAGE_LINES}
          />
        </Show>
      </div>
      <Extrusion
        profile={[
          [-34, 208],
          [-34, 218],
          [-146, 218],
          [-146, 208],
        ]}
        width={width + 40}
        material="body"
      />
      <Extrusion
        profile={[
          TABLE_FRONT,
          ...curve(
            [
              TABLE_BACK,
              [TABLE_BACK[0] - 3, TABLE_BACK[1] + 5],
              [TABLE_BACK[0] - 10, TABLE_BACK[1] + 6],
              [TABLE_BACK[0] - 15, TABLE_BACK[1] + 1],
            ],
            2,
          ),
        ]}
        width={width - 12}
        material="body"
      />

      <Cylinder
        center={center}
        radius={radius}
        width={width}
        material="rubber"
        openEnds
      />
      <For each={SIDES}>
        {(side) => (
          <>
            <Extrusion
              profile={END_PLATE}
              width={7}
              x={side * (END + 8)}
              material="body"
            />
            <Cylinder
              center={center}
              radius={6}
              width={62}
              x={side * (END + 42)}
              material="metal"
            />
            <Cylinder
              center={center}
              radius={17}
              width={9}
              x={side * (END + 20)}
              material="ratchet"
            />
            <Cylinder
              center={center}
              radius={11}
              width={6}
              x={side * (END + 30)}
              material="metal"
              openEnds
            />
            <Cylinder
              center={center}
              radius={21}
              width={18}
              x={side * (END + 46)}
              material="grip"
            />
          </>
        )}
      </For>

      <Part
        class="return-lever"
        name="Return lever"
        hint="Starts a new line."
        style={{
          transform: `translate3d(${-END - 112}px, -372px, -20px) rotateX(24deg)`,
        }}
        onPress={props.controls.onReturn}
      >
        <svg viewBox="0 0 120 130">
          <g class="lever-arm" ref={lever}>
            <path
              d="M100 118C92 92 74 84 60 62 48 44 40 34 22 24 8 16 8 4 20 4 44 4 58 24 70 46 80 66 104 80 112 110Z"
              fill="url(#steel)"
              stroke="#535454"
            />
            <path
              d="M18 9C42 12 54 30 65 49 76 70 98 84 107 110"
              fill="none"
              stroke="#fcfcfc"
              stroke-width="2"
              opacity="0.75"
            />
            <circle cx="105" cy="114" r="10" fill="#c6c6c5" stroke="#4a4a4a" />
            <path d="M98 117 112 111" stroke="#2a2b2c" stroke-width="2.4" />
          </g>
        </svg>
      </Part>
      <Part
        class="line-spacer"
        name="Line spacing"
        hint="Click or drag it to change between 1, 2 and 3."
        style={{
          transform: `translate3d(${-END - 42}px, -322px, -60px) rotateX(24deg)`,
        }}
        onPress={() =>
          props.controls.onSpacingChange(
            ((props.controls.spacing % 3) + 1) as Spacing,
          )
        }
        render={(part) => (
          <Knob
            {...part}
            axis="x"
            value={props.controls.spacing}
            min={1}
            max={3}
            onTurn={turnSpacer}
          />
        )}
      >
        <svg viewBox="0 0 34 40">
          <path
            d="M24 34-5.5 5.5A41 41 0 0 1 36.7-5L37 42H20Z"
            fill="#1d1b19"
            stroke="#77736b"
          />
          <For each={SPACINGS}>
            {(item) => (
              <text
                class="spacer-number"
                x="24"
                y="3"
                transform={`rotate(${item.turn - 14} 24 34)`}
              >
                {item.value}
              </text>
            )}
          </For>
          <g
            class="spacer-arm"
            style={{
              transform: `rotate(${SPACINGS[props.controls.spacing - 1].turn}deg)`,
            }}
          >
            <path
              d="M24 34 17.9 9.7"
              stroke="#44423f"
              stroke-width="5"
              stroke-linecap="round"
            />
            <path
              d="M24 34 17.9 9.7"
              stroke="#aea99d"
              stroke-width="2.6"
              stroke-linecap="round"
            />
            <circle
              cx="17.9"
              cy="9.7"
              r="4.2"
              fill="#191a1c"
              stroke="#666664"
            />
            <circle cx="16.7" cy="8.4" r="1.2" fill="#fff" opacity="0.55" />
          </g>
          <Screw x={24} y={34} turn={30} radius={4} />
        </svg>
      </Part>
      <Part
        class="release-lever"
        name="Paper release"
        hint="Lets go of the paper, so it comes out."
        style={{
          transform: `translate3d(${END - 2}px, -352px, -70px) rotateX(24deg)`,
        }}
        onPress={props.controls.onPaperRelease}
      >
        <svg viewBox="0 0 50 90">
          <path
            d="M14 88C10 60 34 52 30 30 28 20 24 10 34 4c10-4 16 8 10 18C36 40 42 60 24 88Z"
            fill="url(#steel)"
            stroke="#54585b"
          />
          <path
            d="M18 84C18 62 38 50 34 28"
            fill="none"
            stroke="#fff"
            stroke-width="1.8"
          />
        </svg>
      </Part>
      <For each={SIDES}>
        {(side) => (
          <PlatenKnob
            side={side}
            line={props.paper.line}
            onRoll={props.controls.onRoll}
          />
        )}
      </For>
    </Travel>
  );
}

export function PaperCarriage(props: PaperProps) {
  return (
    <Travel paper={props.paper} shifted={props.controls.shifted}>
      <div
        class="paper-place"
        data-leaving={props.sheet === 'leaving' ? '' : undefined}
        data-bail-up={props.sheet === 'in' ? undefined : ''}
        style={{
          transform: `translate3d(0, ${-TYPE_POINT[1]}px, ${TYPE_POINT[0]}px) rotateX(32deg) translateY(15px)`,
        }}
      >
        <Show when={props.sheet !== 'out'}>
          <Paper paper={props.paper} onPick={props.controls.onMoveTo} />
        </Show>
        <div class="paper-bail">
          <For each={SIDES}>
            {(side) => (
              <i class="bail-arm" style={{ left: `${side * 337 + 337}px` }} />
            )}
          </For>
        </div>
        <For each={SIDES}>
          {(side) => (
            <div class="paper-finger" style={{ left: `${side * 327 - 7}px` }} />
          )}
        </For>
      </div>
    </Travel>
  );
}

export function Pointer(props: Props) {
  return (
    <Travel paper={props.paper}>
      <svg
        class="pointer"
        viewBox="-8 0 16 18"
        style={{
          transform: `translate3d(-8px, ${-SCALE.back[1] - 15}px, ${SCALE.back[0] - 8}px) rotateX(32deg)`,
        }}
      >
        <path
          d="M-7 0H7V5L0 17-7 5Z"
          fill="var(--ribbon)"
          stroke="#5c170f"
          stroke-width="0.8"
        />
      </svg>
    </Travel>
  );
}
