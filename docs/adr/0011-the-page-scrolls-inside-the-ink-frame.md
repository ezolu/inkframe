# The page scrolls inside the Ink Frame

In the Ink Frame a rounded sheet lies on ink, and its corners and the navigation stay where they are while its content moves. It is the page that scrolls, though it looks as if the sheet does. The sidebar, the top bar and the dock are `position: sticky`, and the edge of the sheet is drawn over the content by an element that a pointer goes through.

- **The browser's own ways of moving work**: a link to a part of the page, Back to where one was, find in page, a tap on the top of a phone, the address bar that goes away, and printing.
- **The dock has a place after the content**, and floats over it only until the end of the page. So it cannot hide the last action, however high its names make it, and nothing measures it.
- **The page keeps what it brings into view clear of the bars** (`scroll-padding`, on the `html` element while it holds a frame). It is the one style of a component that is on the page itself.
- **An app frame is the outermost part of a page.** An ancestor with `overflow: hidden` would keep the bars from staying in view.

## Considered options

- **A sheet that scrolls by itself, in a frame as high as the window**: simpler to draw, but every point above then needs a script or is lost, and a person without a mouse has to reach the sheet before the keys move it.
- **A dock that is fixed to the window, with room left for it under the content**: the room is a number, and is wrong as soon as a name takes a second line or a phone has an edge of its own.
