/** Falls or moves into place, and moves from one place to another. */
export const OUT = "cubic-bezier(0.23, 1, 0.32, 1)";
export const BOTH = "cubic-bezier(0.32, 0.72, 0, 1)";
/** How things fall. */
export const FALL = "cubic-bezier(0.5, 0, 0.9, 0.7)";

const isStill = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Moves something once, or not at all for people who asked for less of it. */
export function move(
  what: Element | null,
  frames: Keyframe[],
  duration: number,
  more: KeyframeAnimationOptions = {},
) {
  if (isStill()) return;
  what?.animate(frames, { duration, easing: OUT, ...more });
}

/** What's left behind goes away as soon as it's there, and stays away. */
export const leaves =
  (frames: Keyframe[], duration: number, easing = OUT) =>
  (what: HTMLElement | null) => {
    if (!what) return;
    const gone = () => {
      what.style.display = "none";
    };
    if (isStill()) return gone();
    what.animate(frames, { duration, easing, fill: "forwards" }).onfinish =
      gone;
  };

/** The angle of a point around the middle of something: 0 is up. */
export function angleOf(
  what: Element,
  { clientX, clientY }: { clientX: number; clientY: number },
) {
  const { left, top, width, height } = what.getBoundingClientRect();
  return (
    (Math.atan2(clientX - left - width / 2, top + height / 2 - clientY) * 180) /
    Math.PI
  );
}

/** From one angle to another, the short way round. */
export const between = (from: number, to: number) =>
  ((((to - from + 180) % 360) + 360) % 360) - 180;
