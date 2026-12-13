import {
  Slider,
  SliderControl,
  SliderThumb,
  SliderTrack,
} from '@ui-sdk/solid/slider';
import { Tooltip, TooltipContent, TooltipTrigger } from '@ui-sdk/solid/tooltip';
import { For } from 'solid-js';
import { PAPER_COLUMNS } from '../typing/lines';
import type { Controls } from './controls';
import { CENTER_COLUMN, CHARACTER_WIDTH, MARGIN_ROD } from './dimensions';

interface Props {
  controls: Controls;
}

const WIDTH = PAPER_COLUMNS * CHARACTER_WIDTH;
const LEFT = (CENTER_COLUMN - PAPER_COLUMNS) * CHARACTER_WIDTH;
const MIN_LINE = 20;
const STOPS = ['Left margin', 'Right margin'];

export default function MarginStops(props: Props) {
  return (
    <div
      dir="rtl"
      class="margin-rod"
      style={{
        width: `${WIDTH}px`,
        transform: `translate3d(${LEFT}px, ${-MARGIN_ROD[1] - 26}px, ${MARGIN_ROD[0] + 7}px) rotateX(20deg)`,
      }}
      onPointerDown={(event) => event.stopPropagation()}
    >
      <Slider
        aria-label="Margins"
        min={0}
        max={PAPER_COLUMNS}
        minStepsBetweenThumbs={MIN_LINE}
        value={[props.controls.margins.left, props.controls.margins.right]}
        onValueChange={(next) => {
          const [left, right] = next as number[];
          props.controls.onMarginsChange({ left, right });
        }}
      >
        <SliderControl>
          <SliderTrack>
            <For each={STOPS}>
              {(name, index) => (
                <Tooltip delay={250}>
                  <TooltipTrigger
                    render={(part) => (
                      <SliderThumb
                        {...part}
                        class="margin-stop"
                        index={index()}
                        aria-label={name}
                      >
                        <svg viewBox="-16 -26 32 52" aria-hidden="true">
                          <path
                            d="M-4 -10V-14l4-4 4 4V-10Z"
                            fill="#d3d3d1"
                            stroke="#666664"
                          />
                          <rect
                            x="-14"
                            y="-10"
                            width="28"
                            height="18"
                            rx="3"
                            fill="url(#steel)"
                            stroke="#51514f"
                          />
                          <path
                            d="M-11 -6H11"
                            stroke="#fafaf8"
                            stroke-width="1.5"
                            opacity="0.7"
                          />
                          <path
                            d="M-5 8H5L3 18a3 3 0 0 1-6 0Z"
                            fill="#b7b7b5"
                            stroke="#666664"
                          />
                          <circle
                            cy="-1"
                            r="3.4"
                            fill="#e0e0de"
                            stroke="#51514f"
                          />
                        </svg>
                      </SliderThumb>
                    )}
                  />
                  <TooltipContent class="part-hint" dir="ltr">
                    {name}. Drag it to move it.
                  </TooltipContent>
                </Tooltip>
              )}
            </For>
          </SliderTrack>
        </SliderControl>
      </Slider>
    </div>
  );
}
