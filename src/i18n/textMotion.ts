export const MICRO_SCALE_FADE = {
  exitDuration: 288,
  enterDuration: 432,
  delay: 20,
  exitEasing: 'cubic-bezier(0.7, 0, 0.84, 0)',
  enterEasing: 'cubic-bezier(0.32, 0.72, 0, 1)',
  scale: 0.96,
} as const;

export const animateLanguageTextSwap = async (
  getElements: () => HTMLElement[],
  applyChange: () => void,
  signal: AbortSignal,
) => {
  const animations = new Set<Animation>();
  const cancelAnimations = () => {
    animations.forEach((animation) => animation.cancel());
    animations.clear();
  };
  signal.addEventListener('abort', cancelAnimations, { once: true });
  let didApplyChange = false;

  const animate = (entering: boolean) => {
    const frames = [
      { opacity: 0, transform: `scale(${MICRO_SCALE_FADE.scale})` },
      { opacity: 1, transform: 'scale(1)' },
    ];
    return Promise.all(
      getElements().map((element) => {
        const animation = element.animate(
          entering ? frames : [...frames].reverse(),
          {
            duration: entering
              ? MICRO_SCALE_FADE.enterDuration
              : MICRO_SCALE_FADE.exitDuration,
            easing: entering
              ? MICRO_SCALE_FADE.enterEasing
              : MICRO_SCALE_FADE.exitEasing,
            fill: 'forwards',
          },
        );
        animations.add(animation);
        void animation.finished.catch(() => {});
        return animation.finished;
      }),
    );
  };

  try {
    if (signal.aborted) return;
    await animate(false);
    if (signal.aborted) return;
    await new Promise<void>((resolve) => {
      const finish = () => {
        window.clearTimeout(timeout);
        signal.removeEventListener('abort', finish);
        resolve();
      };
      const timeout = window.setTimeout(finish, MICRO_SCALE_FADE.delay);
      signal.addEventListener('abort', finish, { once: true });
    });
    if (signal.aborted) return;
    didApplyChange = true;
    applyChange();
    cancelAnimations();
    await animate(true);
  } catch {
    if (!signal.aborted && !didApplyChange) applyChange();
  } finally {
    signal.removeEventListener('abort', cancelAnimations);
    cancelAnimations();
  }
};
