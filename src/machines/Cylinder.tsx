import { For } from 'solid-js';
import { CAMERA, circle, planeStyle, sideStyle, type Point } from './geometry';

interface Props {
  center: Point;
  radius: number;
  width: number;
  x?: number;
  material: 'metal' | 'rubber' | 'grip' | 'ratchet';
  openEnds?: boolean;
}

export default function Cylinder(props: Props) {
  const x = () => props.x ?? 0;
  const edge = (side: 1 | -1): Point => {
    const { center, radius } = props;
    const forward = radius / 2;
    return [
      center[0] + Math.cos(CAMERA) * forward - side * Math.sin(CAMERA) * radius,
      center[1] + Math.sin(CAMERA) * forward + side * Math.cos(CAMERA) * radius,
    ];
  };

  return (
    <>
      <div
        class={['cylinder', `cylinder-${props.material}`]}
        style={planeStyle(edge(-1), edge(1), props.width, x())}
      />
      <For each={props.openEnds ? [] : [-1, 1]}>
        {(side) => (
          <div
            class={['cylinder-end', `cylinder-${props.material}`]}
            style={sideStyle(
              circle(props.center, props.radius, 40),
              x() + (side * props.width) / 2,
            )}
          />
        )}
      </For>
    </>
  );
}
