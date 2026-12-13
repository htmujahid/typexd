interface Props {
  x: number;
  y: number;
  turn?: number;
  radius?: number;
}

export default function Screw(props: Props) {
  return (
    <g
      transform={`translate(${props.x} ${props.y}) rotate(${props.turn ?? 0}) scale(${(props.radius ?? 6) / 6})`}
    >
      <circle cy="1" r="7.4" fill="#000" opacity="0.5" />
      <circle r="6" fill="#a1a1a0" />
      <circle r="4.6" fill="#cdcdcc" />
      <path d="M-5.6 0H5.6" stroke="#2a2b2c" stroke-width="1.8" />
    </g>
  );
}
