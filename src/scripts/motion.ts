// Whether the page may move: not with Reduce Motion on, nor once the visitor
// has pressed Pause motion, which lasts until they leave the page (the site
// stores nothing).
const reduced = matchMedia("(prefers-reduced-motion: reduce)");

export const canMove = () =>
  !reduced.matches && !document.documentElement.hasAttribute("data-still");

/** Calls [listener] whenever canMove may have changed, until [signal]. */
export function onMotionChange(listener: () => void, signal: AbortSignal) {
  reduced.addEventListener("change", listener, { signal });
  document.addEventListener("motionchange", listener, { signal });
}

export function setStill(still: boolean) {
  document.documentElement.toggleAttribute("data-still", still);
  document.dispatchEvent(new Event("motionchange"));
}
