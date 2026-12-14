// Tree view foundations: the spec tokens, densities, which items show, and
// how checks propagate. Values from spec/extended/tree-view/specs.md.
import { readFileSync } from "node:fs"
import { assert, describe, it } from "@effect/vitest"
import {
  checkOf,
  flatten,
  itemHeight,
  spec,
  toggleCheck,
  type TreeItem,
  visibleNodes
} from "../../src/extended/components/TreeView/TreeView.ts"

interface Token {
  readonly reference?: string
  readonly value?: string | number
}

const tokens: Readonly<Record<string, Token>> = JSON.parse(
  readFileSync(new URL("../../spec/extended/tokens/md.comp.tree-view.json", import.meta.url), "utf8")
).tokens

const token = (name: string) => tokens[`md.comp.tree-view.${name}`]

describe("TreeView spec", () => {
  it("matches every measurement token", () => {
    const pairs: ReadonlyArray<readonly [string, number]> = [
      ["item.container.height", spec.itemHeight],
      ["density.step", spec.densityStep],
      ["item.leading-space", spec.itemPadding],
      ["item.trailing-space", spec.itemPadding],
      ["indent", spec.indent],
      ["expand-icon.size", spec.expandIconSize],
      ["expand-icon.trailing-space", spec.expandIconSpace],
      ["checkbox.size", spec.checkboxSize],
      ["checkbox.space", spec.checkboxSpace],
      ["leading-icon.size", spec.iconSize],
      ["leading-icon.trailing-space", spec.betweenSpace],
      ["trailing-text.leading-space", spec.betweenSpace],
      ["loading.indicator.size", spec.loadingIndicatorSize]
    ]
    for (const [name, value] of pairs) assert.strictEqual(token(name)?.value, value, name)
  })

  it("takes the item's colors, shapes and type from the expressive list item", () => {
    assert.strictEqual(token("selected.container.color")?.reference, "md.comp.list.list-item.selected.container.color")
    assert.strictEqual(token("selected.content.color")?.reference, "md.comp.list.list-item.selected.label-text.color")
    assert.strictEqual(token("item.container.shape")?.reference, "md.comp.list.list-item.container.expressive.shape")
    assert.strictEqual(
      token("item.selected.container.shape")?.reference,
      "md.comp.list.list-item.selected.container.shape"
    )
    assert.strictEqual(token("item.label-text.type")?.reference, "md.sys.typescale.body-large")
    assert.strictEqual(token("indent")?.reference, "md.sys.measurement.space300")
  })

  it("takes 4dp from every item per step of density", () => {
    assert.deepStrictEqual(([0, -1, -2, -3] as const).map(itemHeight), [48, 44, 40, 36])
  })
})

const items: ReadonlyArray<TreeItem> = [
  {
    id: "a",
    label: "A",
    children: [
      { id: "a1", label: "A1", children: [{ id: "a1x", label: "A1x" }] },
      { id: "a2", label: "A2" },
      { id: "a3", label: "A3", disabled: true }
    ]
  },
  { id: "b", label: "B", expandable: true },
  { id: "c", label: "C" }
]
const nodes = flatten(items)
const ids = (list: ReadonlyArray<{ readonly id: string }>) => list.map((node) => node.id)

describe("TreeView nodes", () => {
  it("flattens depth first, each parent before its children", () => {
    assert.deepStrictEqual(ids(nodes), ["a", "a1", "a1x", "a2", "a3", "b", "c"])
    assert.deepStrictEqual(
      nodes.map((node) => [node.parent, node.branch]),
      [
        [null, true],
        ["a", true],
        ["a1", false],
        ["a", false],
        ["a", false],
        [null, true],
        [null, false]
      ]
    )
  })

  it("shows the items whose every ancestor is open", () => {
    assert.deepStrictEqual(ids(visibleNodes(nodes, [])), ["a", "b", "c"])
    assert.deepStrictEqual(ids(visibleNodes(nodes, ["a"])), ["a", "a1", "a2", "a3", "b", "c"])
    // An open child of a closed parent stays hidden.
    assert.deepStrictEqual(ids(visibleNodes(nodes, ["a1"])), ["a", "b", "c"])
    assert.deepStrictEqual(ids(visibleNodes(nodes, ["a", "a1"])), ["a", "a1", "a1x", "a2", "a3", "b", "c"])
  })
})

describe("TreeView checks", () => {
  it("checks a parent and everything under it, except disabled items", () => {
    assert.deepStrictEqual(toggleCheck(nodes, [], "a"), ["a", "a1", "a1x", "a2"])
    assert.deepStrictEqual(toggleCheck(nodes, ["a", "a1", "a1x", "a2"], "a"), [])
  })

  it("checks a parent once all its children are, and clears it when one isn't", () => {
    const one = toggleCheck(nodes, ["a2", "a3"], "a1x")
    assert.deepStrictEqual(one, ["a", "a1", "a1x", "a2", "a3"])
    assert.deepStrictEqual(toggleCheck(nodes, one, "a2"), ["a1", "a1x", "a3"])
  })

  it("shows mixed on a parent with some of what's under it checked", () => {
    assert.strictEqual(checkOf(nodes, ["a1x"], "a"), "mixed")
    assert.strictEqual(checkOf(nodes, ["a1x"], "a1"), "mixed")
    assert.strictEqual(checkOf(nodes, ["a1x"], "a2"), "unchecked")
    assert.strictEqual(checkOf(nodes, ["a"], "a"), "checked")
    assert.strictEqual(checkOf(nodes, ["a1x"], "a", false), "unchecked")
  })

  it("toggles one item alone without propagation, and keeps ids not in the tree", () => {
    assert.deepStrictEqual(toggleCheck(nodes, [], "a", false), ["a"])
    assert.deepStrictEqual(toggleCheck(nodes, ["later"], "c"), ["later", "c"])
  })
})
