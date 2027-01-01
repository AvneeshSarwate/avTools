// Makes a page act as if the Mac had a touchscreen: the panel's fingers and pen
// arrive as the events a touch browser gives (pointer, touch, mouse, click),
// so the page's own code needs nothing for it. vite.ts adds it to a page; by
// hand it is one line, before the page's scripts:
//   <script type="module" src="http://localhost:5310/touch.js"></script>
// Without the bridge running it does not load, and the page is as it was.
//
// The events are made here, not by the browser, so `isTrusted` is false and
// they do not count as the user acting: see TODO.md.

import { connected } from "./panel.js";

/** The number the pen comes as. */
const PEN = 32;
/** Above the ids Chrome gives its own pointers. */
const FIRST_ID = 1000;
/** How far a finger may stray and still be tapping, px. */
const SLOP = 10;

/** Every finger and pen on or over the page, by pointerId. */
const pointers = new Map();
let primaryTouch = null;

// ---------- looking like a touchscreen ----------

// Only with the panel there as the page loads: otherwise it would be untrue.
if (connected) lookLikeTouchscreen();

function lookLikeTouchscreen() {
  Object.defineProperty(navigator, "maxTouchPoints", { get: () => 10, configurable: true });
  for (const name of ["ontouchstart", "ontouchmove", "ontouchend", "ontouchcancel"]) {
    for (const owner of [window, Document.prototype, HTMLElement.prototype, SVGElement.prototype]) {
      if (name in owner) continue;
      const handlers = new WeakMap();
      Object.defineProperty(owner, name, {
        configurable: true,
        enumerable: true,
        get() {
          return handlers.get(this) ?? null;
        },
        set(handler) {
          this.removeEventListener(name.slice(2), handlers.get(this));
          handlers.set(this, typeof handler === "function" ? handler : null);
          if (typeof handler === "function") this.addEventListener(name.slice(2), handler);
        },
      });
    }
  }
}

// The browser only captures pointers it made; do it here for these. By the
// window an element is in now: one moved to another keeps its first one's methods.
const MINE = Symbol.for("touch-bridge");
window[MINE] = { pointers, capture };
const mineIn = (element) => element.ownerDocument.defaultView?.[MINE];
const native = Object.fromEntries(["setPointerCapture", "releasePointerCapture", "hasPointerCapture"].map((name) => [name, Element.prototype[name]]));
Element.prototype.setPointerCapture = function (id) {
  const mine = mineIn(this);
  const pointer = mine?.pointers.get(id);
  if (!pointer) native.setPointerCapture.call(this, id);
  else if (pointer.down) mine.capture(pointer, this);
};
Element.prototype.releasePointerCapture = function (id) {
  const mine = mineIn(this);
  const pointer = mine?.pointers.get(id);
  if (!pointer) native.releasePointerCapture.call(this, id);
  else if (pointer.captured === this) mine.capture(pointer, null);
};
Element.prototype.hasPointerCapture = function (id) {
  const pointer = mineIn(this)?.pointers.get(id);
  return pointer ? pointer.captured === this : native.hasPointerCapture.call(this, id);
};
function capture(pointer, element) {
  pointer.captured = element;
}
/** The page hears of a capture just before the pointer's next event, as in the browser. */
function tellCapture(pointer) {
  const { captured, told = null } = pointer;
  if (captured === told) return;
  pointer.told = captured;
  if (told) firePointer("lostpointercapture", pointer, told);
  if (captured) firePointer("gotpointercapture", pointer, captured);
}

// ---------- where things are ----------

/** Where the page is on the screen. A real mouse event says exactly; until one comes, assume the toolbars are all at the top. */
let offset = null;
const windowNow = () => `${screenX} ${screenY} ${outerWidth} ${outerHeight} ${innerWidth} ${innerHeight}`;
const origin = () => (offset?.window === windowNow() ? offset : { x: screenX + (outerWidth - innerWidth) / 2, y: screenY + outerHeight - innerHeight });
addEventListener(
  "pointermove",
  (event) => {
    if (event.isTrusted) offset = { x: event.screenX - event.clientX, y: event.screenY - event.clientY, window: windowNow() };
  },
  true,
);

/** What is at a point of the page, inside shadow roots too; null outside the page. */
function elementAt(x, y) {
  let element = document.elementFromPoint(x, y);
  for (let inner; (inner = element?.shadowRoot?.elementFromPoint(x, y)) && inner !== element; ) element = inner;
  return element;
}
const parentOf = (element) => element.parentElement ?? element.getRootNode().host ?? null;
const chain = (element) => (element ? [element, ...chain(parentOf(element))] : []);

// ---------- making the events ----------

const BUTTONS = { 0: 1, 2: 2, 5: 32 };
const at = (pointer) => ({ view: window, composed: true, clientX: pointer.x, clientY: pointer.y, screenX: pointer.screenX, screenY: pointer.screenY });

function firePointer(type, pointer, target, relatedTarget = null) {
  const pressing = pointer.down && !pointer.lifting;
  const event = new PointerEvent(type, {
    ...at(pointer),
    bubbles: type !== "pointerenter" && type !== "pointerleave",
    cancelable: ["pointerdown", "pointermove", "pointerup", "pointerover", "pointerout"].includes(type),
    pointerId: pointer.id,
    pointerType: pointer.pen ? "pen" : "touch",
    isPrimary: pointer.primary,
    button: type === "pointerdown" || type === "pointerup" ? pointer.button : type === "pointermove" || (type === "gotpointercapture" && !pointer.lifting) ? -1 : 0,
    buttons: pressing ? BUTTONS[pointer.button] : 0,
    pressure: pressing ? pointer.pressure : 0,
    tiltX: pointer.tiltX,
    tiltY: pointer.tiltY,
    relatedTarget,
  });
  // The browser's answer for an event it did not make is an empty list, and code that draws from the list would draw nothing.
  if (type === "pointermove") Object.defineProperty(event, "getCoalescedEvents", { value: () => [event] });
  return target.dispatchEvent(event);
}

/** A mouse event as a touch browser sends after a tap, and along with a pen. */
function fireMouse(type, pointer, target, { button = 0, buttons = 0, detail = 0, relatedTarget = null } = {}) {
  const make = type === "click" ? PointerEvent : MouseEvent;
  return target.dispatchEvent(
    new make(type, {
      ...at(pointer),
      bubbles: type !== "mouseenter" && type !== "mouseleave",
      cancelable: type !== "mouseenter" && type !== "mouseleave",
      button,
      buttons,
      detail,
      relatedTarget,
      ...(type === "click" ? { pointerId: pointer.id, pointerType: pointer.pen ? "pen" : "touch" } : {}),
    }),
  );
}

/** A finger's touch event goes to what it first touched, wherever it is now. Answers whether the page let it be. */
function fireTouch(type, pointer) {
  const touchOf = (one) => new Touch({ identifier: one.number, target: one.start, clientX: one.x, clientY: one.y, screenX: one.screenX, screenY: one.screenY, pageX: one.x + scrollX, pageY: one.y + scrollY, radiusX: 1, radiusY: 1, force: one.pressure });
  const ended = type === "touchend" || type === "touchcancel";
  const touches = [...pointers.values()].filter((one) => !one.pen && one.down && !(ended && one === pointer));
  return pointer.start.dispatchEvent(
    new TouchEvent(type, { bubbles: true, cancelable: type !== "touchcancel" && !pointer.scroller, composed: true, view: window, touches: touches.map(touchOf), targetTouches: touches.filter((one) => one.start === pointer.start).map(touchOf), changedTouches: [touchOf(pointer)] }),
  );
}

/** Tell the page what the pointer is over now, if that changed. */
function moveOver(pointer, target, kind, fire) {
  const old = pointer[`${kind}Over`] ?? null;
  if (target === old) return;
  pointer[`${kind}Over`] = target;
  const before = chain(old);
  const after = chain(target);
  if (old?.isConnected) {
    fire(`${kind}out`, old, target);
    for (const element of before) if (!after.includes(element)) fire(`${kind}leave`, element, target);
  }
  if (target) {
    fire(`${kind}over`, target, old);
    for (const element of after.reverse()) if (!before.includes(element)) fire(`${kind}enter`, element, old);
  }
}
const pointerOver = (pointer, target) => moveOver(pointer, target, "pointer", (type, element, other) => firePointer(type, pointer, element, other));
/** One mouse for them all, as in a browser. */
const mouse = {};
const mouseOver = (pointer, target) => moveOver(mouse, target, "mouse", (type, element, other) => fireMouse(type, pointer, element, { relatedTarget: other }));

// ---------- what the browser does with them ----------

/** A press moves the focus. */
function focusFrom(target) {
  const element = chain(target).find((one) => one.matches("input, textarea, select, button, a[href], summary, [tabindex], [contenteditable]:not([contenteditable=false])") && !one.disabled);
  if (element) element.focus({ preventScroll: true });
  else document.activeElement?.blur?.();
}

let lastClick = null;
function click(pointer, target) {
  const again = lastClick && performance.now() - lastClick.time < 400 && Math.hypot(pointer.x - lastClick.x, pointer.y - lastClick.y) < 30;
  const detail = again ? lastClick.detail + 1 : 1;
  lastClick = { time: performance.now(), x: pointer.x, y: pointer.y, detail };
  fireMouse("click", pointer, target, { detail });
  if (detail === 2) fireMouse("dblclick", pointer, target, { detail });
}

/** What a drag from `target` would scroll, as `touch-action` allows; null for nothing. */
function scrollerFor(target, dx, dy) {
  const sideways = Math.abs(dx) > Math.abs(dy);
  for (const element of chain(target)) {
    const style = getComputedStyle(element);
    if (!["auto", "manipulation"].includes(style.touchAction) && !style.touchAction.includes(sideways ? "pan-x" : "pan-y")) return null;
    const root = element === document.scrollingElement;
    const overflow = sideways ? style.overflowX : style.overflowY;
    const room = sideways ? element.scrollWidth - element.clientWidth : element.scrollHeight - element.clientHeight;
    if (room > 0 && (root ? overflow !== "hidden" : overflow === "auto" || overflow === "scroll")) return element;
  }
  return null;
}

/** Move a slider's handle to the finger. */
function slide(pointer) {
  const { start: input } = pointer;
  const box = input.getBoundingClientRect();
  const [min, max] = [Number(input.min || 0), Number(input.max || 100)];
  // The middle of the handle, 16px wide, goes from half of it in to half of it from the end.
  const along = Math.min(1, Math.max(0, (pointer.x - box.left - 8) / (box.width - 16)));
  const old = input.value;
  // The element's own setter: React replaces it to keep track.
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(input, min + (max - min) * (getComputedStyle(input).direction === "rtl" ? 1 - along : along));
  if (input.value !== old) input.dispatchEvent(new Event("input", { bubbles: true }));
}
const isSlider = (element) => element.localName === "input" && element.type === "range" && !element.disabled;

// ---------- from the panel ----------

function press(pointer) {
  const target = pointer.pointerOver;
  Object.assign(pointer, { start: target, startX: pointer.x, startY: pointer.y, lifting: false, scroller: null, strayed: false, startValue: target.value });
  if (!pointer.pen) {
    pointer.primary = primaryTouch === null;
    if (pointer.primary) primaryTouch = pointer;
  }
  pointer.down = true;
  // `quiet`: the page asked for no mouse events. `handled`: for no scrolling or click either.
  pointer.quiet = !firePointer("pointerdown", pointer, target);
  // A finger is captured by what it touches from the start.
  if (!pointer.pen && pointer.captured === null) capture(pointer, target);
  pointer.handled = pointer.pen ? false : !fireTouch("touchstart", pointer);
  if (pointer.pen && !pointer.quiet && fireMouse("mousedown", pointer, target, { button: pointer.button === 2 ? 2 : 0, buttons: pointer.button === 2 ? 2 : 1, detail: 1 })) focusFrom(target);
  if (isSlider(target)) slide(pointer);
}

function move(pointer) {
  const target = pointer.captured?.isConnected ? pointer.captured : elementAt(pointer.x, pointer.y);
  if (!pointer.scroller) {
    tellCapture(pointer);
    pointerOver(pointer, target);
    if (target) firePointer("pointermove", pointer, target);
    if (pointer.pen && target && !(pointer.down && pointer.quiet)) {
      mouseOver(pointer, target);
      fireMouse("mousemove", pointer, target, { buttons: pointer.down ? (pointer.button === 2 ? 2 : 1) : 0 });
    }
  }
  if (!pointer.down) return;
  const [dx, dy] = [pointer.x - pointer.startX, pointer.y - pointer.startY];
  const strays = !pointer.strayed && Math.hypot(dx, dy) > SLOP;
  if (strays) pointer.strayed = true;
  if (!pointer.pen && !fireTouch("touchmove", pointer) && strays) pointer.handled = true;
  if (isSlider(pointer.start)) return slide(pointer);
  if (pointer.pen) return;
  if (strays && !pointer.handled && pointer.primary && [...pointers.values()].filter((one) => one.down).length === 1) {
    pointer.scroller = scrollerFor(pointer.start, dx, dy);
    if (pointer.scroller) {
      // The browser takes the finger for scrolling: that is the last the page hears of the pointer.
      pointer.lifting = true;
      firePointer("pointercancel", pointer, target ?? pointer.start);
      capture(pointer, null);
      tellCapture(pointer);
      pointerOver(pointer, null);
    }
  }
  if (pointer.scroller) pointer.scroller.scrollBy({ left: pointer.lastX - pointer.x, top: pointer.lastY - pointer.y, behavior: "instant" });
}

function lift(pointer) {
  const target = pointer.captured?.isConnected ? pointer.captured : (elementAt(pointer.x, pointer.y) ?? pointer.start);
  if (!pointer.scroller) {
    pointer.lifting = true;
    tellCapture(pointer);
    firePointer("pointerup", pointer, target);
  }
  capture(pointer, null);
  tellCapture(pointer);
  if (!pointer.pen) pointerOver(pointer, null);
  const letBe = pointer.pen || fireTouch("touchend", pointer);
  pointer.down = false;
  const tapped = pointer.start.isConnected && !pointer.strayed;
  if (isSlider(pointer.start) && pointer.start.value !== pointer.startValue) pointer.start.dispatchEvent(new Event("change", { bubbles: true }));
  if (pointer.pen) {
    const right = pointer.button === 2;
    if (!pointer.quiet) fireMouse("mouseup", pointer, target, { button: right ? 2 : 0, detail: 1 });
    if (right) fireMouse("contextmenu", pointer, target, { button: 2 });
    else {
      // As with a mouse: what the press and the lift have in common.
      const common = chain(pointer.start).find((element) => chain(target).includes(element));
      if (common) click(pointer, common);
    }
    return;
  }
  if (tapped && letBe && !pointer.handled && pointer.primary) {
    if (!pointer.quiet) {
      mouseOver(pointer, pointer.start);
      fireMouse("mousemove", pointer, pointer.start);
      if (fireMouse("mousedown", pointer, pointer.start, { buttons: 1, detail: 1 })) focusFrom(pointer.start);
      fireMouse("mouseup", pointer, pointer.start, { detail: 1 });
    }
    click(pointer, pointer.start);
  }
}

function forget(pointer) {
  pointers.delete(pointer.id);
  if (primaryTouch === pointer) primaryTouch = null;
}

/** One line from reader.m: number, 1 down / 2 hovering / 0 gone, screen x and y, time, and for the pen its pressure, tilt, side button and eraser. */
function receive([number, state, sx, sy, , pressure = 0.5, tiltX = 0, tiltY = 0, side = 0, eraser = 0]) {
  const id = FIRST_ID + number;
  const pen = number === PEN;
  const down = state === 1;
  let pointer = pointers.get(id);
  const page = origin();
  if (!pointer) {
    // What starts outside the page is not the page's.
    if (state === 0 || !elementAt(sx - page.x, sy - page.y)) return;
    pointer = { id, number, pen, primary: pen || primaryTouch === null, down: false, captured: null, button: 0 };
    pointers.set(id, pointer);
  }
  // Zeros: the panel was unplugged, and the last place is all there is.
  if (state !== 0 || sx !== 0 || sy !== 0) Object.assign(pointer, { lastX: pointer.x ?? sx - page.x, lastY: pointer.y ?? sy - page.y, x: sx - page.x, y: sy - page.y, screenX: sx, screenY: sy });
  Object.assign(pointer, { tiltX, tiltY });
  if (down) pointer.pressure = pressure;
  if (down && !pointer.down) {
    pointer.button = eraser ? 5 : side ? 2 : 0;
    const target = elementAt(pointer.x, pointer.y);
    if (!target) return;
    // A finger comes down as it arrives; a pen was hovering.
    pointer.down = !pen;
    pointerOver(pointer, target);
    if (pen) mouseOver(pointer, target);
    press(pointer);
  } else if (!down && pointer.down) lift(pointer);
  else move(pointer);
  if (state === 0) {
    pointerOver(pointer, null);
    forget(pointer);
  }
}

function cancelAll() {
  for (const pointer of [...pointers.values()]) {
    if (pointer.down) {
      if (!pointer.scroller) {
        tellCapture(pointer);
        pointer.lifting = true;
        firePointer("pointercancel", pointer, pointer.captured ?? pointer.start);
      }
      capture(pointer, null);
      tellCapture(pointer);
      if (!pointer.pen) fireTouch("touchcancel", pointer);
      pointer.down = false;
    }
    pointerOver(pointer, null);
    forget(pointer);
  }
}

// ---------- the bridge ----------

let socket = null;
let told = "";
/** Tell the bridge where this window is, so that it gets what touches it. */
function tell() {
  const state = document.visibilityState === "visible" ? `${screenX} ${screenY} ${outerWidth} ${outerHeight}` : "hidden";
  if (state === told || socket?.readyState !== WebSocket.OPEN) return;
  if (state === "hidden") cancelAll();
  told = state;
  socket.send(state);
}
function connect() {
  socket = new WebSocket(new URL(import.meta.url).origin.replace("http", "ws"));
  socket.onopen = () => {
    told = "";
    tell();
  };
  socket.onmessage = ({ data }) => {
    const lines = JSON.parse(data);
    dispatchEvent(new CustomEvent("touchbridge", { detail: lines }));
    lines.forEach(receive);
  };
  socket.onclose = () => {
    cancelAll();
    setTimeout(connect, 3000);
  };
}
document.addEventListener("visibilitychange", tell);
// Nothing says that a window was moved.
setInterval(tell, 200);
connect();

// A window the page opens and draws into itself is part of the page: put this in it too.
const { open } = window;
window.open = function (...given) {
  const opened = open.apply(this, given);
  // Once the page has written what it wants there.
  // One with an address is a page by itself.
  if (opened && (!given[0] || given[0] === "about:blank")) setTimeout(() => join(opened), 0);
  return opened;
};
function join(opened) {
  if (opened.closed || opened[MINE]) return;
  const script = opened.document.createElement("script");
  script.type = "module";
  script.src = import.meta.url;
  opened.document.head.append(script);
}
