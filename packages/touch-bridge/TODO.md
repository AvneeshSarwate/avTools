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
  The browser's own menu does not open for it.
- **Scrolling that glides on** after the finger lifts. Snap points and scroll
  areas inside others are the hard part.
- **Selecting text**: a word, or by dragging. The handles would have to be drawn.
- **Frames** (`<iframe>`) from the same site. Others need the line themselves.

A page script cannot do these properly:

- **Pinch to zoom the page**: scripts cannot set the browser's zoom, and scaling
  the page instead changes its layout.
- **Counting as the user acting**: starting sound, going full screen, opening a
  file chooser or a `<select>` with a touch. Sound works once the page has had
  one real click or key press.

Another way in, to try for those two: send the touches through Chrome's
debugging connection, so that Chrome takes them as its own and pages need no
line. It takes a separate Chrome profile that other programs can control, or an
extension that shows a "debugging this browser" banner. Zoom, sound and the pen
are untested that way.
