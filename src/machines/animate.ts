export function animate(
  element: Element | undefined,
  keyframes: Keyframe[] | PropertyIndexedKeyframes,
  options: KeyframeAnimationOptions,
) {
  if (!element?.animate) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  element.animate(keyframes, options);
}
