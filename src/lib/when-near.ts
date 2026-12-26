/** Calls `ready` once, when something is nearly in view. Returns a clean-up. */
export function whenNear(what: Element, ready: () => void) {
  const watch = new IntersectionObserver(
    ([{ isIntersecting }]) => {
      if (!isIntersecting) return;
      watch.disconnect();
      ready();
    },
    { rootMargin: "300px" },
  );
  watch.observe(what);
  return () => watch.disconnect();
}
