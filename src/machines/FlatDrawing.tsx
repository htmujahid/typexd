import { For } from 'solid-js';
import type { Shape } from './flat';

interface Props {
  name: string;
  shapes: readonly Shape[];
}

export default function FlatDrawing(props: Props) {
  return (
    <svg class="flat-drawing" aria-hidden="true">
      <For each={props.shapes}>
        {(shape, index) => (
          <For each={shape.paints}>
            {(paint, layer) => {
              if (typeof paint === 'string') {
                return <path d={shape.path} fill={paint} />;
              }
              const id = () => `${props.name}-${index()}-${layer()}`;
              return (
                <>
                  <linearGradient
                    id={id()}
                    gradientUnits="userSpaceOnUse"
                    x1={paint.from[0]}
                    y1={paint.from[1]}
                    x2={paint.to[0]}
                    y2={paint.to[1]}
                  >
                    <For each={paint.stops}>
                      {([offset, color]) => (
                        <stop offset={offset} stop-color={color} />
                      )}
                    </For>
                  </linearGradient>
                  <path d={shape.path} fill={`url(#${id()})`} />
                </>
              );
            }}
          </For>
        )}
      </For>
    </svg>
  );
}
