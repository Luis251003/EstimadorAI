let locks = 0;
let restore: (() => void) | undefined;
/** Los diálogos anidados comparten el bloqueo hasta que se cierra el último. */
export function lockModalScroll(): () => void {
  if (locks === 0) {
    const scroller = document.getElementById("main-content");
    const bodyOverflow = document.body.style.overflow;
    const contentOverflow = scroller?.style.overflow;
    document.body.style.overflow = "hidden";
    if (scroller) scroller.style.overflow = "hidden";
    restore = () => {
      document.body.style.overflow = bodyOverflow;
      if (scroller) scroller.style.overflow = contentOverflow ?? "";
    };
  }
  locks += 1;
  let released = false;
  return () => {
    if (released) return;
    released = true;
    locks -= 1;
    if (locks === 0) {
      restore?.();
      restore = undefined;
    }
  };
}
