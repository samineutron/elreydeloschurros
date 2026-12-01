export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function clampProgress(value: number): number {
  return Math.min(1, Math.max(0, value));
}
