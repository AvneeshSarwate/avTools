# To do

Where touches can land in the wrong place (`origin` in `touch.js`, `screen` in
`reader.m`):

- **Browser zoom**: positions assume 100%.
- **Mirrored displays**: the panel is taken to be filled by the picture. If the
  main display has another shape, and so black bars at the sides, touches are
  off horizontally. Extended displays are not affected.
- **Several external displays**: the first one found is taken to be the
  touchscreen.
- **Developer tools or a sidebar docked left or at the bottom**: the page's
  place in the window is guessed, as if everything around it were at the top,
  until the mouse has moved over the page (again after the window moves or
  changes size).

What a real touchscreen does and `touch.js` does not. Compare each with
Chrome's own touch (`Input.dispatchTouchEvent` over its debugging connection),
event by event.

A page script can do these:

- **One `touchmove` for all the fingers that moved**: now there is one each.
- **Press and hold**: the `contextmenu` event, for pages with their own menus.
  The browser's own menu does not open for it. Until then the pen's side button
  is the only right click.
- **Scrolling that glides on** after the finger lifts. Snap points and scroll
  areas inside others are the hard part.
- **Selecting text**: a word, or by dragging. The handles would have to be drawn.
- **Frames** (`<iframe>`) from the same site. Others need the line themselves.

A page script cannot do these properly:

- **Pinch to zoom the page**: scripts cannot set the browser's zoom, and scaling
  the page instead changes its layout.
- **Counting as the user acting**, which the browser wants before it opens a
  native `<select>`, a colour box (`<input type="color">`), a file chooser or a
  new window, goes full screen or starts sound. Within a few seconds of a real
  click or key press they may work; sound keeps working after one; windows also
  open if the site may open pop-ups. In the page, a control of the app's own is
  the way (`Chooser` in `apps/visual-nodes/src/ui/controls.tsx`).

Two other ways in, for when that is not enough:

Through Chrome's debugging connection, so that Chrome takes the touches as its
own and pages need no line. Tried from a test program: a `<select>` opens, sound
starts, windows open, full screen works, and the pen's pressure and tilt arrive
along with fingers. Press and hold still gives no `contextmenu`. It takes an
extension (a banner 57px high in every window of its Chrome profile, and opening
developer tools on the page ends it) or an app of our own such as Electron. Not
tried: whether a finger can choose from the opened list, which is a Mac menu
outside the page.

Simpler: TouchBridge makes a real mouse click for a tap, and the rest
stays as it is. No banner or other browser, and it reaches a native dropdown's
list, which opens outside the page. It needs the Accessibility permission, and
the mouse pointer jumps to the tap. Not tried.

## The apps

Only `visual-nodes` and `composite` are meant to be used by touch for now.

**visual-nodes**

- Right clicks, until there is press and hold: removing a wire or a curve's
  point, copying and pasting a colour.
- The `fx` buttons of custom panels (`.vn-param.is-compact`) show only when a
  mouse is over the row. They work, unseen.
- Opening the panel in its own window, when pop-ups are not allowed (above).

**composite**, and the sketches it shows. From reading the code: try each first.

- Native dropdowns: picture, size and fps in the take player.
- Colour boxes: split-sweep's regions, the piano roll's metadata.
- File choosers: opening a take, importing a project.
- Right clicks, until there is press and hold: the piano roll's expression menu.

## Not checked

- Resting the palm while using the pen: whether the panel reports it as fingers.
- The pen's eraser end, and its side button, on the real panel.
- Browser zoom, and several external displays (above).
- Two windows of exactly the same place and size: the first found gets the touch.
