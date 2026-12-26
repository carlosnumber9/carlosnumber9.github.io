export function focusExperienceDetails(
  details: HTMLDivElement | null,
  pendingFocus: { current: boolean },
) {
  if (!details || !pendingFocus.current) return;

  pendingFocus.current = false;
  details
    .querySelector<HTMLAnchorElement>('a[href]')
    ?.focus({ preventScroll: true });
}
