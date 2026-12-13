import { createMemo, For } from 'solid-js';
import { buildStrips, planeStyle, sideStyle, type Point } from './geometry';

interface Props {
  profile: readonly Point[];
  width: number;
  x?: number;
  material: 'body' | 'metal' | 'rubber';
  rounded?: boolean;
  openEnds?: boolean;
}

const OVERLAP = 1;

export default function Extrusion(props: Props) {
  const strips = createMemo(() =>
    buildStrips(props.profile).filter(
      (strip) => strip.facesViewer || !props.openEnds,
    ),
  );
  const x = () => props.x ?? 0;

  return (
    <>
      <For each={strips()}>
        {(strip) => (
          <div
            class={[
              'face',
              `material-${props.material}`,
              { 'face-rounded': Boolean(props.rounded) },
            ]}
            style={{
              ...planeStyle(
                strip.front,
                strip.back,
                props.width + OVERLAP,
                x(),
                OVERLAP,
              ),
              '--shading': strip.shading,
            }}
          />
        )}
      </For>
      <For each={props.openEnds ? [] : [-1, 1]}>
        {(side) => (
          <div
            class={['face', 'side', `material-${props.material}`]}
            style={sideStyle(props.profile, x() + (side * props.width) / 2)}
          />
        )}
      </For>
    </>
  );
}
