import { bindDrag, dragThreshold } from '@ui-sdk/core';
import { clamp } from '@ui-sdk/core/number';
import {
  createEffect,
  createMemo,
  createSignal,
  onCleanup,
  onSettled,
} from 'solid-js';
import type { Paper } from '../typing/lines';
import type { Strike } from '../typing/strokes';
import type { Jam, Sheet } from '../typing/writing';
import { animate } from './animate';
import { Carriage, PaperCarriage, Pointer } from './Carriage';
import ControlBar from './ControlBar';
import type { Controls } from './controls';
import { FrameBack, FrameFront } from './Frame';
import { CHARACTER_WIDTH } from './dimensions';
import { buildTrains } from './key-places';
import Keyboard from './Keyboard';
import Links from './Links';
import Ribbon from './Ribbon';
import Spools from './Spools';
import TypeBasket from './TypeBasket';

interface Props {
  paper: Paper;
  strike: Strike;
  returns: number;
  rings: number;
  sheet: Sheet;
  jam: Jam | null;
  controls: Controls;
  pressed: readonly string[];
}

const DESIGN_WIDTH = 1470;
const DESIGN_HEIGHT = 840;
const SPACE_ABOVE = 168;
const MIN_SCALE = 0.44;
const MAX_SCALE = 1.25;
const MAX_TURN = 38;

const TRAINS = buildTrains();

export default function Machine(props: Props) {
  let stage!: HTMLDivElement;
  let view!: HTMLDivElement;
  const [width, setWidth] = createSignal(DESIGN_WIDTH);
  const [windowHeight, setWindowHeight] = createSignal(900);
  const [turn, setTurn] = createSignal(0);
  const [dragging, setDragging] = createSignal(false);

  const scale = createMemo(() => {
    const fit = Math.min(
      width() / DESIGN_WIDTH,
      (windowHeight() - SPACE_ABOVE) / DESIGN_HEIGHT,
    );
    return Math.min(MAX_SCALE, Math.max(MIN_SCALE, fit));
  });

  createEffect(
    () => props.strike.count,
    (count) => {
      if (!count) return;
      animate(
        view,
        { translate: ['0 0', '0 1.4px', '0 0'], offset: [0, 0.45, 1] },
        { duration: 110 },
      );
    },
  );
  createEffect(
    () => props.returns,
    (count) => {
      if (!count) return;
      animate(
        view,
        {
          translate: ['0 0', '0 0', '3px 0', '-1px 0', '0 0'],
          offset: [0, 0.65, 0.75, 0.87, 1],
        },
        { duration: 460 },
      );
    },
  );

  onSettled(() => {
    const onResize = () => setWindowHeight(window.innerHeight);
    const observer = new ResizeObserver(([entry]) =>
      setWidth(entry.contentRect.width),
    );
    onResize();
    observer.observe(stage);
    window.addEventListener('resize', onResize);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', onResize);
    };
  });

  const turnBy = (distance: number) => {
    setDragging(true);
    setTurn(clamp(distance * 0.15, -MAX_TURN, MAX_TURN));
  };

  const startSlide = () => {
    const { line, column } = props.paper;
    let last = column;
    return (distance: number) => {
      const next = column - Math.round(distance / (CHARACTER_WIDTH * scale()));
      if (next === last) return;
      last = next;
      props.controls.onMoveTo(line, next);
    };
  };

  let stopDrag: (() => void) | undefined;
  onCleanup(() => stopDrag?.());

  const startDrag = (event: PointerEvent) => {
    if (event.button !== 0) return;
    const onCarriage = (event.target as Element).closest('.carriage');
    const drag = onCarriage ? startSlide() : turnBy;
    stopDrag?.();
    stopDrag = bindDrag(stage, event, {
      threshold: dragThreshold,
      onMove: ({ x }) => drag(x - event.clientX),
      onEnd: () => {
        setDragging(false);
        setTurn(0);
      },
    });
  };

  return (
    <div
      class="stage"
      ref={stage}
      data-dragging={dragging() ? '' : undefined}
      style={{
        '--scale': String(scale()),
        '--turn': `${turn()}deg`,
      }}
      onPointerDown={startDrag}
      onMouseDown={(event) => event.preventDefault()}
    >
      <div class="machine-view" ref={view}>
        <svg class="finishes" aria-hidden="true">
          <linearGradient id="steel" x2="1" y2="0.6">
            <stop offset="0" stop-color="#77736b" />
            <stop offset="0.3" stop-color="#b9b5ac" />
            <stop offset="0.45" stop-color="#f6f3ec" />
            <stop offset="0.58" stop-color="#a39f96" />
            <stop offset="1" stop-color="#5f5b54" />
          </linearGradient>
        </svg>
        <div class="machine-world">
          <FrameBack rings={props.rings} />
        </div>
        <div class="machine-world">
          <Carriage
            paper={props.paper}
            controls={props.controls}
            returns={props.returns}
            sheet={props.sheet}
          />
        </div>
        <div class="machine-world">
          <PaperCarriage
            paper={props.paper}
            controls={props.controls}
            sheet={props.sheet}
          />
        </div>
        <div class="machine-world">
          <TypeBasket
            trains={TRAINS}
            strike={props.strike}
            jam={props.jam}
            onFree={props.controls.onFreeBars}
          />
          <Links trains={TRAINS} strike={props.strike} />
          <Spools strokes={props.strike.count} />
          <Ribbon ink={props.controls.ink} strike={props.strike} />
        </div>
        <div class="machine-world">
          <FrameFront controls={props.controls} />
          <ControlBar controls={props.controls} />
          <Keyboard pressed={props.pressed} controls={props.controls} />
        </div>
        <div class="machine-world">
          <Pointer paper={props.paper} />
        </div>
      </div>
    </div>
  );
}
