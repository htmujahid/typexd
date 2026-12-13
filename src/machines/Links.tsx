import { createEffect, createMemo } from 'solid-js';
import type { Strike } from '../typing/strokes';
import { animate } from './animate';
import { LEVER } from './dimensions';
import { planeStyle } from './geometry';
import { findTrain, holdPoint, type Train } from './key-places';

interface Props {
  trains: readonly Train[];
  strike: Strike;
}

const TOP = 222;
const BOTTOM = LEVER.rear[1];
const WIDTH = 720;
const HEIGHT = Math.hypot(TOP - BOTTOM, 21);
const RISE = (TOP - BOTTOM) / HEIGHT;

const viewBox = `${-WIDTH / 2} 0 ${WIDTH} ${HEIGHT}`;
const place = planeStyle(
  [LEVER.rear[0], BOTTOM],
  [LEVER.rear[0] - 21, TOP],
  WIDTH,
);

const pathOf = (train: Train) => {
  const hold = holdPoint(train);
  const height = (y: number) => ((TOP - y) / RISE).toFixed(1);
  return `M${train.x.toFixed(1)} ${height(BOTTOM)}V${height(BOTTOM + 9)}L${hold.x.toFixed(1)} ${height(hold.y)}`;
};

export default function Links(props: Props) {
  let moving!: SVGSVGElement;
  const paths = createMemo(() => props.trains.map(pathOf));
  const driven = () =>
    paths()[findTrain(props.trains, props.strike.character)] ?? '';

  createEffect(
    () => props.strike.count,
    (count) => {
      if (!count) return;
      animate(
        moving,
        {
          translate: ['0 0', '0 -9px', '0 0'],
          opacity: [1, 1, 0],
          offset: [0, 0.4, 1],
        },
        { duration: 320 },
      );
    },
  );

  return (
    <>
      <svg class="links" viewBox={viewBox} style={place}>
        <path d={paths().join('')} />
      </svg>
      <svg
        class="links links-driven"
        ref={moving}
        viewBox={viewBox}
        style={place}
      >
        <path d={driven()} />
      </svg>
    </>
  );
}
