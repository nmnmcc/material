---
"@nmnmcc/material": minor
---

`ScrollField` now draws the caret the specs show in its text field: a 2dp primary bar, 48dp tall, at the selection, blinking 500ms on and 500ms off as Compose's cursor does, steady under reduced motion, hidden while a range is selected and drawn in CanvasText in forced colors. It replaces the thinner native caret. The new `PlaceScrollFieldCaret` mount draws it.

A swipe, a mouse drag, a wheel or a trackpad now ends as Compose Material 3's scroll field does: a fling carries on along Android's spline decay at the release speed and then snaps onto a value on Compose's pager spring, where it used to be the browser's momentum and CSS snapping. A fast fling crosses many values, so long lists stay quick to scroll, and a press on a moving list stops it. Looping lists now repeat enough to cover the fastest fling.
