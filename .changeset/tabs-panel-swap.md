---
"@nmnmcc/material": patch
---

`Tabs` no longer flashes both panels when the selected tab changes. The panel being left now goes in the same frame the new one appears. Before, it stayed visible below the new panel for a frame or more while the kit waited for an exit that the spec never gives panels.
