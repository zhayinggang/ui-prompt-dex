export function motionEnabled(): boolean {
  return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function play(
  target: Element,
  keyframes: Keyframe[],
  options: KeyframeAnimationOptions,
): Animation | undefined {
  if (motionEnabled()) return target.animate(keyframes, options);
  return undefined;
}
