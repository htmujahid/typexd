import { createEffect, For } from 'solid-js';
import type { Ink } from '../typing/cells';
import type { Strike } from '../typing/strokes';
import { animate } from './animate';
import { TYPE_POINT } from './dimensions';
import { CAMERA } from './geometry';

const GUIDE = 24;
const SPOOL = { x: 226, z: 48, y: 214 };
const FROM = { z: TYPE_POINT[0] + 14, y: TYPE_POINT[1] - 13 };
const LIFT = { black: 16, red: 22 };
const STRIKE_TIME = 200;

const run = SPOOL.x - GUIDE;
const degrees = (angle: number) => (angle * 180) / Math.PI;

const bend = (lift: number) => ({
  y: FROM.y + lift * Math.cos(CAMERA),
  z: FROM.z - lift * Math.sin(CAMERA),
});

const sideStyle = (side: number, lift: number) => {
  const { y, z } = bend(lift);
  const flat = Math.hypot(run, SPOOL.z - z);
  const yaw = degrees(Math.atan2(SPOOL.z - z, run));
  const slope = degrees(Math.atan2(y - SPOOL.y, flat));
  return {
    width: `${flat}px`,
    transform: `translate3d(${side * GUIDE}px, ${-y}px, ${z}px) rotateY(${side > 0 ? -yaw : 180 + yaw}deg) skewY(${slope}deg)`,
  };
};

const middleStyle = (lift: number) => {
  const { y, z } = bend(lift);
  return {
    width: `${GUIDE * 2}px`,
    transform: `translate3d(${-GUIDE}px, ${-y}px, ${z}px)`,
  };
};

const carrierStyle = (lift: number) => {
  const { y, z } = bend(lift);
  return {
    transform: `translate3d(0, ${-y}px, ${z}px) rotateX(32deg) translate3d(-32px, -12px, 6px)`,
  };
};

const PARTS = [
  (lift: number) => sideStyle(-1, lift),
  middleStyle,
  (lift: number) => sideStyle(1, lift),
];

interface Props {
  ink: Ink;
  strike: Strike;
}

export default function Ribbon(props: Props) {
  const elements: HTMLElement[] = [];
  let carrier!: SVGSVGElement;

  createEffect(
    () => ({ count: props.strike.count, lift: LIFT[props.ink] }),
    ({ count, lift }) => {
      if (!count) return;
      const jump = (
        element: Element,
        style: (lift: number) => Record<string, string>,
      ) => {
        const down = style(0);
        const up = style(lift);
        animate(
          element,
          [
            { ...down, easing: 'ease-out' },
            { ...up, offset: 0.2 },
            { ...up, offset: 0.5, easing: 'ease-in' },
            down,
          ],
          { duration: STRIKE_TIME },
        );
      };
      PARTS.forEach((style, index) => jump(elements[index], style));
      jump(carrier, carrierStyle);
    },
  );

  return (
    <div class="vibrator">
      <For each={PARTS} keyed={false}>
        {(style, index) => (
          <div
            class="ribbon"
            ref={(element) => {
              elements[index] = element;
            }}
            style={style()(0)}
          />
        )}
      </For>
      <svg
        class="ribbon-carrier"
        ref={carrier}
        viewBox="-32 -12 64 52"
        style={carrierStyle(0)}
      >
        <path
          d="M-27-8Q-27-10-25-10H-23Q-21-10-21-8V31H21V-8Q21-10 23-10H25Q27-10 27-8V37H-27Z"
          fill="url(#steel)"
          stroke="#424343"
          stroke-width="0.8"
        />
        <path d="M-24-7V8M24-7V8" stroke="#2c2d2e" stroke-width="1.2" />
      </svg>
      <svg
        class="type-guide"
        viewBox="-32 0 64 34"
        style={{
          transform: `translate3d(0, ${-TYPE_POINT[1]}px, ${TYPE_POINT[0]}px) rotateX(32deg) translate3d(-32px, 11px, 12px)`,
        }}
      >
        <path
          d="M-28 1H-9V9Q-9 13-5 13H5Q9 13 9 9V1H28V14Q28 19 20 20L12 34H-12L-20 20Q-28 19-28 14Z"
          fill="url(#steel)"
          stroke="#424343"
        />
        <path
          d="M-26 3H-11V10Q-11 15-6 15H6Q11 15 11 10V3H26"
          fill="none"
          stroke="#fcfcfc"
          opacity="0.8"
        />
        <circle cx="-19" cy="11" r="2.6" fill="#4a4a4a" />
        <circle cx="19" cy="11" r="2.6" fill="#4a4a4a" />
      </svg>
    </div>
  );
}
