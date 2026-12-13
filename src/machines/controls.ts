import type { Ink } from '../typing/cells';

export interface Margins {
  left: number;
  right: number;
}

export type Spacing = 1 | 2 | 3;

export interface Controls {
  ink: Ink;
  margins: Margins;
  tabStops: readonly number[];
  spacing: Spacing;
  marginReleased: boolean;
  shifted: boolean;
  onInkChange: (ink: Ink) => void;
  onMarginsChange: (margins: Margins) => void;
  onSpacingChange: (spacing: Spacing) => void;
  onKeyDown: (name: string, event: PointerEvent) => void;
  onKeyUp: (event: PointerEvent) => void;
  onBackspaceHeld: () => void;
  onReturn: () => void;
  onRoll: (lines: number) => void;
  onMoveTo: (line: number, column: number) => void;
  onMarginRelease: () => boolean;
  onTabSet: () => void;
  onTabClear: () => void;
  onPaperRelease: () => void;
  onFreeBars: () => void;
}
