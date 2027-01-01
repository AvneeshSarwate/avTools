// Every drag in the app: it follows the pointer that began it and no other, so
// a second finger elsewhere does not steer it, and a second one on the same
// element does not begin another.
interface Drag {
  /** Each move, with how far it has come from where it began. */
  move(event: PointerEvent, dx: number, dy: number): void;
  /** Once, however it ends. `cancelled`: not by letting go. */
  end?(event: PointerEvent, cancelled: boolean): void;
  /** Keep the pointer's events, hover and cursor on the element. Default true; not for a drag that looks for what it is over. */
  capture?: boolean;
}

const dragged = new WeakSet<Element>();

/** Begin from a pointerdown. False if it is not one to drag with: another button, or the element is being dragged already. */
export function startDrag(event: React.PointerEvent | PointerEvent, { move, end, capture = true }: Drag): boolean {
  const element = event.currentTarget as Element;
  if (event.button !== 0 || dragged.has(element)) return false;
  const { pointerId, clientX, clientY } = event;
  // The element's own window: the panel may be in another.
  const view = element.ownerDocument.defaultView!;
  dragged.add(element);
  if (capture) element.setPointerCapture(pointerId);
  const finish = (last: PointerEvent, cancelled: boolean) => {
    dragged.delete(element);
    for (const [type, listener] of listeners) view.removeEventListener(type, listener, true);
    end?.(last, cancelled);
  };
  const mine = (run: (event: PointerEvent) => void) => (next: PointerEvent) => {
    if (next.pointerId === pointerId) run(next);
  };
  const listeners = [
    // Let go where this window could not hear it: the button is up, so the drag is over.
    ["pointermove", mine((next) => ((next.buttons & 1) === 0 ? finish(next, true) : move(next, next.clientX - clientX, next.clientY - clientY)))],
    ["pointerup", mine((next) => finish(next, false))],
    ["pointercancel", mine((next) => finish(next, true))],
  ] as const;
  for (const [type, listener] of listeners) view.addEventListener(type, listener, true);
  return true;
}
