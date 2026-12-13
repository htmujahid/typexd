import { createEffect } from 'solid-js';
import { animate } from './animate';
import { planeStyle } from './geometry';

interface Props {
  rings: number;
}

export default function Bell(props: Props) {
  let dome!: SVGGElement;

  createEffect(
    () => props.rings,
    (rings) => {
      if (!rings) return;
      animate(
        dome,
        {
          transform: [0, 9, -7, 5, -3, 0].map((angle) => `rotate(${angle}deg)`),
        },
        { duration: 500, easing: 'ease-out' },
      );
    },
  );

  return (
    <svg
      class="bell"
      viewBox="-28 -44 56 50"
      style={planeStyle([-150, 199], [-174, 243], 56, 302)}
    >
      <defs>
        <radialGradient id="bell-shine" cx="0.34" cy="0.28" r="0.85">
          <stop offset="0" stop-color="#ffeec0" />
          <stop offset="0.3" stop-color="#d9a441" />
          <stop offset="0.75" stop-color="#8a5a17" />
          <stop offset="1" stop-color="#4a2d08" />
        </radialGradient>
      </defs>
      <path d="M-3-8H3V5H-3Z" fill="#77736b" />
      <g ref={dome}>
        <path
          d="M-25-8C-25-29-14-38 0-38S25-29 25-8Z"
          fill="url(#bell-shine)"
          stroke="#3a2409"
        />
        <path
          d="M-26-8H26V-4H-26Z"
          fill="#c08a32"
          stroke="#3a2409"
          stroke-width="0.8"
        />
        <circle cy="-39" r="4" fill="#d9d5cc" stroke="#4a4a4a" />
      </g>
    </svg>
  );
}
