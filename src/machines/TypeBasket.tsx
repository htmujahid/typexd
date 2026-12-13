import { createEffect, For, Show } from 'solid-js';
import type { Strike } from '../typing/strokes';
import type { Jam } from '../typing/writing';
import { animate } from './animate';
import { BASKET, ringPlace, TYPE_POINT } from './dimensions';
import { findTrain, type Train } from './key-places';
import Part from './Part';

interface Props {
  trains: readonly Train[];
  strike: Strike;
  jam: Jam | null;
  onFree: () => void;
}

const { length: LENGTH, splay: SPLAY } = BASKET;
const STRIKE_TIME = 130;
const JAMMED_AT = [-9, -26];
const TANGLE = 9;

const swing = (angle: number, degrees: number) =>
  `${ringPlace(0)} rotateZ(${angle}deg) translateY(${LENGTH}px) rotateX(${degrees}deg)`;
const rest = (angle: number) => swing(angle, -90 - SPLAY);

const onRing = (radius: number, degrees: number) => {
  const angle = (degrees * Math.PI) / 180;
  return `${(Math.sin(angle) * radius).toFixed(1)} ${(Math.cos(angle) * radius).toFixed(1)}`;
};
const arc = (radius: number, half: number) =>
  `M${onRing(radius, -half)}A${radius} ${radius} 0 ${half > 90 ? 1 : 0} 0 ${onRing(radius, half)}`;

export default function TypeBasket(props: Props) {
  const elements: HTMLElement[] = [];
  const barOf = (character: string) => {
    const bar = findTrain(props.trains, character);
    return bar < 0 ? Math.floor(props.trains.length / 2) : bar;
  };
  const struck = () => barOf(props.strike.character);
  const place = (bar: number, angle: number) => {
    const bars = props.jam?.map(barOf) ?? [];
    const order = bars.indexOf(bar);
    if (order < 0) return rest(angle);
    const lean = bar < bars[1 - order] ? TANGLE : -TANGLE;
    return swing(angle + lean, JAMMED_AT[order]);
  };
  const isJammed = (bar: number) =>
    props.jam?.some((item) => barOf(item) === bar) ?? false;

  createEffect(
    () => ({
      count: props.strike.count,
      bar: struck(),
      angle: props.trains[struck()].angle,
    }),
    ({ count, bar, angle }) => {
      if (!count) return;
      animate(
        elements[bar],
        [
          { transform: rest(angle), easing: 'ease-in' },
          { transform: swing(angle, -4), offset: 0.4 },
          { transform: rest(angle) },
        ],
        { duration: STRIKE_TIME },
      );
      animate(
        elements[bar],
        {
          visibility: Array<string>(5).fill('visible'),
          opacity: [0, 0, 1, 0, 0],
          offset: [0, 0.2, 0.4, 0.6, 1],
        },
        { duration: STRIKE_TIME, pseudoElement: '::before' },
      );
    },
  );

  return (
    <>
      <svg
        class="segment"
        viewBox="-160 -20 320 190"
        style={{ transform: `${ringPlace(-5)} translate(-160px, -20px)` }}
      >
        <path
          d={arc(96, 64)}
          fill="none"
          stroke="url(#steel)"
          stroke-width="26"
        />
        <path
          d={arc(101, 63)}
          fill="none"
          stroke="#131416"
          stroke-width="15"
          stroke-dasharray="2 2"
        />
        <path d={arc(84, 64)} fill="none" stroke="#ebeceb" stroke-width="1" />
        <path d={arc(109, 64)} fill="none" stroke="#323334" stroke-width="2" />
        <path d={arc(62, 56)} fill="none" stroke="#3d3e40" stroke-width="3" />
        <For each={[-46, 0, 46]}>
          {(angle) => (
            <g transform={`translate(${onRing(66, angle)}) rotate(${angle})`}>
              <circle r="5" fill="#acacac" stroke="#292a2b" />
              <path d="M-4 1.5 4 -1.5" stroke="#292a2b" stroke-width="1.6" />
            </g>
          )}
        </For>
      </svg>
      <For each={props.trains} keyed={false}>
        {(train, bar) => (
          <div
            class="type-bar"
            ref={(element) => {
              elements[bar] = element;
            }}
            style={{
              height: `${LENGTH}px`,
              transform: place(bar, train().angle),
            }}
            data-jammed={isJammed(bar) ? '' : undefined}
          >
            <span class="type-slug">
              <span>{train().key.shift}</span>
              <span>{train().key.base}</span>
            </span>
          </div>
        )}
      </For>
      <Show when={props.jam}>
        <Part
          class="jammed-bars"
          name="Jammed type bars"
          hint="Click to push them back down, or press Alt."
          style={{
            transform: `translate3d(-45px, ${-TYPE_POINT[1] - 40}px, ${TYPE_POINT[0] + 44}px) rotateX(32deg)`,
          }}
          onPress={props.onFree}
        />
      </Show>
    </>
  );
}
