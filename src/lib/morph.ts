/** Changes screen with a smooth shape-to-shape animation on phones that support it. */
export function morph(update: () => void): void {
  const root = document.documentElement;
  root.style.setProperty('--enter-x', '0px');

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reducedMotion || !('startViewTransition' in document)) {
    update();
    return;
  }

  // The morph is the animation, so screens skip their usual entrance while it runs.
  root.toggleAttribute('data-morphing', true);
  const transition = document.startViewTransition(async () => {
    update();
    await new Promise((resolve) => setTimeout(resolve, 20));
  });
  void transition.finished.finally(() => root.removeAttribute('data-morphing'));
}
