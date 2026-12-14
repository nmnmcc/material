---
"@nmnmcc/material": patch
---

A modal `BottomSheet` without `snapPoints` no longer opens over the whole window. When its content is taller than half the window, it opens at half the window, as the bottom sheet guidelines require. The handle, the arrow keys or a swipe then pull it up to its full height, where the content scrolls. Each move is reported with `Snapped`, and the next open starts at half again. A sheet no taller than half the window still opens at its content's height.
