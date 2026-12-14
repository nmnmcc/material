---
"@nmnmcc/material": patch
---

`Carousel` items with `onPress` now change shape when pressed, as the carousel's accessibility guidance shows: the pressed item grows 10dp along the carousel on the fast spatial spring, its neighbours give way, and it springs back on release (not under reduced motion). In a horizontal carousel, Up and Down now leave the carousel for the next or previous focusable element on the page, such as a Show all button, where they used to do nothing. A new `disabled` option on an item draws it at 38% (its outline at 12%), marks it `aria-disabled` and leaves it out of Tab, the arrow keys and activation.
