// Pane expansion: the anchors a drag handle snaps to, how a release, a tap
// and a key choose one, and what the handle reads aloud, as Compose's
// `PaneExpansionState` and `PaneExpansionDragHandle` do.
// https://m3.material.io/foundations/layout/scaffold (drag handle)
import { assert, describe, it } from "@effect/vitest"
import {
  anchorCss,
  anchorDescription,
  anchorWidth,
  defaultAnchors,
  dragHandleAttrs,
  nextAnchor,
  PaneExpansionAnchor,
  settleAnchor,
  stepAnchor,
  stepOfKey
} from "../../src/adaptive/PaneExpansion.ts"

const { FromEnd, FromStart, Proportion } = PaneExpansionAnchor.cases
const available = 1000
const widths = (anchors: ReadonlyArray<PaneExpansionAnchor | undefined>) =>
  anchors.map((anchor) => (anchor === undefined ? undefined : anchorWidth(anchor, available)))

describe("PaneExpansion", () => {
  it("an anchor is a share of the width or a distance from either edge, kept within it", () => {
    assert.strictEqual(anchorWidth(Proportion.make({ proportion: 0.5 }), available), 500)
    assert.strictEqual(anchorWidth(FromStart.make({ offset: 360 }), available), 360)
    assert.strictEqual(anchorWidth(FromEnd.make({ offset: 360 }), available), 640)
    assert.strictEqual(anchorWidth(FromStart.make({ offset: 1200 }), available), 1000)
    assert.strictEqual(anchorWidth(FromEnd.make({ offset: 1200 }), available), 0)
  })

  it("in CSS, each anchor measures the scaffold's content box less the spacer", () => {
    assert.strictEqual(anchorCss(Proportion.make({ proportion: 0.5 }), 24), "calc((100% - 24px) * 0.5)")
    assert.strictEqual(anchorCss(FromStart.make({ offset: 360 }), 24), "min(360px, 100% - 24px)")
    assert.strictEqual(anchorCss(FromEnd.make({ offset: 360 }), 24), "max(0px, 100% - 384px)")
  })

  it("the scaffold page's anchors: collapsed, 360dp, 412dp, half, and the full width", () => {
    assert.deepStrictEqual(widths(defaultAnchors("first")), [0, 360, 412, 500, 1000])
    assert.deepStrictEqual(widths(defaultAnchors("second")), [0, 500, 588, 640, 1000])
  })

  it("a slow release settles at the nearest anchor", () => {
    const anchors = defaultAnchors("first")
    assert.deepStrictEqual(widths([settleAnchor(anchors, available, 380, 0)]), [360])
    assert.deepStrictEqual(widths([settleAnchor(anchors, available, 400, 199)]), [412])
    assert.deepStrictEqual(widths([settleAnchor(anchors, available, 900, -100)]), [1000])
  })

  it("a fling, from 200px/s, settles at the nearest anchor in its direction", () => {
    const anchors = defaultAnchors("first")
    assert.deepStrictEqual(widths([settleAnchor(anchors, available, 365, 200)]), [412])
    assert.deepStrictEqual(widths([settleAnchor(anchors, available, 405, -800)]), [360])
    assert.deepStrictEqual(widths([settleAnchor(anchors, available, 520, 800)]), [1000])
    // Past the last anchor in its direction, the nearest one behind.
    assert.deepStrictEqual(widths([settleAnchor(anchors, available, 1000, 800)]), [1000])
  })

  it("a tap moves to the next wider anchor, and from the widest back to the first", () => {
    const anchors = defaultAnchors("first")
    assert.deepStrictEqual(widths([nextAnchor(anchors, available, 360)]), [412])
    assert.deepStrictEqual(widths([nextAnchor(anchors, available, 1000)]), [0])
  })

  it("keys step through the anchors in the reading direction", () => {
    const anchors = defaultAnchors("first")
    const step = (width: number, key: string, rtl = false) => {
      const move = stepOfKey(key, rtl)
      return move === undefined ? undefined : widths([stepAnchor(anchors, available, width, move)])[0]
    }
    assert.strictEqual(step(360, "ArrowRight"), 412)
    assert.strictEqual(step(360, "ArrowLeft"), 0)
    assert.strictEqual(step(360, "ArrowLeft", true), 412)
    assert.strictEqual(step(380, "ArrowLeft"), 360)
    assert.strictEqual(step(0, "ArrowLeft"), 0)
    assert.strictEqual(step(412, "Home"), 0)
    assert.strictEqual(step(412, "End"), 1000)
    assert.strictEqual(step(412, "Enter"), 500)
    assert.strictEqual(step(412, " "), 500)
    assert.strictEqual(step(412, "Tab"), undefined)
  })

  it("the handle is a vertical separator valued in percent, with Compose's words", () => {
    assert.strictEqual(anchorDescription(Proportion.make({ proportion: 0.5 })), "50 percent")
    assert.strictEqual(anchorDescription(FromEnd.make({ offset: 412 })), "412 DPs from end")
    assert.deepStrictEqual(dragHandleAttrs({ width: 360, available, anchor: FromStart.make({ offset: 360 }) }), {
      role: "separator",
      tabindex: "0",
      "aria-orientation": "vertical",
      "aria-label": "Pane expansion drag handle",
      "aria-valuemin": "0",
      "aria-valuemax": "100",
      "aria-valuenow": "36",
      "aria-valuetext": "Current pane split, 360 DPs from start"
    })
  })
})
