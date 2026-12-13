import type { ComponentProps, JSX } from '@solidjs/web';
import { Tooltip, TooltipContent, TooltipTrigger } from '@ui-sdk/solid/tooltip';

interface Props {
  name: string;
  hint: string;
  class: string;
  style?: JSX.CSSProperties;
  render?: ComponentProps<typeof TooltipTrigger>['render'];
  onPress?: (event: MouseEvent) => void;
  children?: JSX.Element;
}

export default function Part(props: Props) {
  return (
    <Tooltip delay={250}>
      <TooltipTrigger
        class={['part', props.class]}
        style={props.style}
        aria-label={props.name}
        render={props.render}
        onPointerDown={(event: PointerEvent) => event.stopPropagation()}
        onClick={(event: MouseEvent) => props.onPress?.(event)}
      >
        {props.children}
      </TooltipTrigger>
      <TooltipContent class="part-hint">
        {props.name}. {props.hint}
      </TooltipContent>
    </Tooltip>
  );
}
