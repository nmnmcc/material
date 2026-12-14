/**
 * TreeView: a hierarchy of items that hold other items, opened and closed in
 * place; its items act, are selected one at a time, or are checked.
 *
 * @see spec/extended/tree-view/specs.md
 *
 * **Anatomy** A `<ul>` tree of expressive list items, each a 48dp row
 * indented 24dp per level: an expand icon on parents (an empty space on
 * leaves, so labels line up), a drawn checkbox in a multi-select tree, an
 * optional leading icon, the label and optional trailing text. A parent's
 * children are a group inside it that grows open on the default spatial
 * spring; a parent whose children load shows a loading item.
 *
 * **Behaviour** Selection belongs to the caller: `selected` and `onSelect`.
 * Which parents are open is the caller's when it gives `expanded`, and the
 * tree's own otherwise, from `initialExpanded`; either way `onExpand` tells
 * which parents opened, so their children can load. A press on the expand
 * icon opens or closes a parent. A press elsewhere on an item selects it
 * (`single`), checks it (`multiple`: a parent checks everything under it),
 * or acts (`none`: `onActivate` on a leaf, opening or closing a parent).
 *
 * **Accessibility** A `tree` of `treeitem`s with their level, position and
 * `aria-expanded`, `aria-selected` or `aria-checked` (`mixed` on a partly
 * checked parent). One tab stop; the arrows, Home, End, `*` and typed
 * characters move through it as the WAI-ARIA tree view pattern describes.
 *
 * **Deviations** Material 3 has no tree: the spec is
 * `spec/extended/tree-view/`. Checkboxes are drawn rather than separate
 * controls, since a tree item can't hold one.
 *
 * @example
 * ```ts
 * import { Schema, type Scope } from "effect"
 * import { UiSchema } from "effect/ui"
 * import { Html } from "effect/ui/html"
 * import { TreeView, type TreeItem } from "@nmnmcc/material/extended/TreeView"
 *
 * const files: ReadonlyArray<TreeItem> = [
 *   {
 *     id: "src",
 *     label: "src",
 *     icon: "folder",
 *     children: [
 *       { id: "src/index.ts", label: "index.ts", icon: "description" },
 *       { id: "src/app.ts", label: "app.ts", icon: "description" }
 *     ]
 *   },
 *   { id: "package.json", label: "package.json", icon: "description" }
 * ]
 *
 * const Message = UiSchema.TaggedEnum({ SelectedFile: { ids: Schema.Array(Schema.String) } })
 *
 * export const Files = Html.component({
 *   name: "Files",
 *   model: Schema.Struct({ selected: Schema.Array(Schema.String) }),
 *   message: Message
 * }).make({
 *   init: () => ({ selected: [] }),
 *   update: { SelectedFile: ($, { ids }) => $.evolve({ selected: () => ids }) },
 *   view: (h, model) =>
 *     TreeView(h, {
 *       label: "Files",
 *       items: files,
 *       initialExpanded: ["src"],
 *       selection: "single",
 *       selected: model.selected,
 *       onSelect: (ids) => Message.SelectedFile({ ids })
 *     })
 * })
 * ```
 *
 * @since 0.4.0
 */
import { Schema, type Scope } from "effect"
import { Component, UiSchema } from "effect/ui"
import { Html, HtmlCommand } from "effect/ui/html"
import { Collapsible, ListNavigation, Typeahead } from "effect/ui/kit"
import { Icon, type IconInput } from "../../../Icon.ts"
import { Ripple } from "../../../Ripple.ts"
import { className } from "../../../Typography.ts"
import { LoadingIndicator } from "../../../components/LoadingIndicator/LoadingIndicator.ts"

// ---------------------------------------------------------------------------
// Specs (md.comp.tree-view)
// ---------------------------------------------------------------------------

/**
 * The numbers of `spec/extended/tree-view/specs.md`, in dp, at density 0.
 *
 * @category tokens
 * @since 0.4.0
 */
export const spec = {
  itemHeight: 48,
  /** What each step of density takes from an item. */
  densityStep: 4,
  itemPadding: 16,
  indent: 24,
  expandIconSize: 20,
  expandIconSpace: 4,
  checkboxSize: 18,
  checkboxSpace: 20,
  iconSize: 20,
  betweenSpace: 12,
  loadingIndicatorSize: 20
} as const

/**
 * A density of the tree: 0, the default, to −3, each 4dp shorter.
 *
 * @category schemas
 * @since 0.4.0
 */
export const TreeViewDensity = Schema.Literals([0, -1, -2, -3])

/**
 * A density of the tree.
 *
 * @category models
 * @since 0.4.0
 */
export type TreeViewDensity = typeof TreeViewDensity.Type

/**
 * The height of an item at a density.
 *
 * @category utils
 * @since 0.4.0
 */
export const itemHeight = (density: TreeViewDensity): number => spec.itemHeight + density * spec.densityStep

/**
 * How items respond to a press: they act (`none`), one is selected
 * (`single`), or many are checked (`multiple`).
 *
 * @category schemas
 * @since 0.4.0
 */
export const TreeViewSelection = Schema.Literals(["none", "single", "multiple"])

/**
 * A selection mode of the tree.
 *
 * @category models
 * @since 0.4.0
 */
export type TreeViewSelection = typeof TreeViewSelection.Type

// ---------------------------------------------------------------------------
// Items and nodes
// ---------------------------------------------------------------------------

/**
 * An item of a tree.
 *
 * - `id`: unique in the tree; what `selected` and `expanded` hold.
 * - `label`: its name, on one line.
 * - `icon`: a leading icon, such as a folder or a file.
 * - `trailingText`: a count or a size at the end.
 * - `children`: makes it a parent. `expandable` makes it one whose children
 *   haven't loaded yet, and `loading` shows the loading item while it's open.
 * - `disabled`: can be focused, but not pressed, selected or opened.
 *
 * @category models
 * @since 0.4.0
 */
export interface TreeItem {
  readonly id: string
  readonly label: string
  readonly icon?: IconInput | undefined
  readonly trailingText?: string | undefined
  readonly children?: ReadonlyArray<TreeItem> | undefined
  readonly expandable?: boolean | undefined
  readonly loading?: boolean | undefined
  readonly disabled?: boolean | undefined
}

/**
 * An item as the tree's behaviour sees it: its place, without content.
 *
 * @category schemas
 * @since 0.4.0
 */
export const TreeNode = Schema.Struct({
  id: Schema.String,
  label: Schema.String,
  parent: Schema.NullOr(Schema.String),
  branch: Schema.Boolean,
  disabled: Schema.Boolean
})

/**
 * An item's place in the tree.
 *
 * @category models
 * @since 0.4.0
 */
export type TreeNode = typeof TreeNode.Type

const isBranch = (item: TreeItem) => item.children !== undefined || item.expandable === true

/**
 * Every item of `items`, depth first: each parent before its children.
 *
 * @category utils
 * @since 0.4.0
 */
export const flatten = (items: ReadonlyArray<TreeItem>): ReadonlyArray<TreeNode> => {
  const nodes: Array<TreeNode> = []
  const visit = (list: ReadonlyArray<TreeItem>, parent: string | null) => {
    for (const item of list) {
      nodes.push({ id: item.id, label: item.label, parent, branch: isBranch(item), disabled: item.disabled === true })
      if (item.children !== undefined) visit(item.children, item.id)
    }
  }
  visit(items, null)
  return nodes
}

/**
 * The items shown, in order: those whose every ancestor is open.
 *
 * @category utils
 * @since 0.4.0
 */
export const visibleNodes = (
  nodes: ReadonlyArray<TreeNode>,
  expanded: ReadonlyArray<string>
): ReadonlyArray<TreeNode> => {
  const open = new Set(expanded)
  const shown = new Set<string>()
  return nodes.filter((node) => {
    const visible = node.parent === null || (open.has(node.parent) && shown.has(node.parent))
    if (visible) shown.add(node.id)
    return visible
  })
}

const childrenOf = (nodes: ReadonlyArray<TreeNode>): ReadonlyMap<string | null, ReadonlyArray<string>> => {
  const map = new Map<string | null, Array<string>>()
  for (const node of nodes) {
    const list = map.get(node.parent)
    if (list === undefined) map.set(node.parent, [node.id])
    else list.push(node.id)
  }
  return map
}

const descendantsOf = (children: ReadonlyMap<string | null, ReadonlyArray<string>>, id: string): Array<string> => {
  const out: Array<string> = []
  const stack = [...(children.get(id) ?? [])]
  while (stack.length > 0) {
    const next = stack.pop()!
    out.push(next)
    stack.push(...(children.get(next) ?? []))
  }
  return out
}

/**
 * How a multi-select tree shows an item: checked, mixed (a parent with some
 * but not all of what's under it checked), or unchecked.
 *
 * @category models
 * @since 0.4.0
 */
export type TreeCheck = "checked" | "mixed" | "unchecked"

/**
 * The check an item shows, given the checked ids. Without `propagate`, an
 * item is checked or not by itself.
 *
 * @category utils
 * @since 0.4.0
 */
export const checkOf = (
  nodes: ReadonlyArray<TreeNode>,
  selected: ReadonlyArray<string>,
  id: string,
  propagate = true
): TreeCheck => {
  const set = new Set(selected)
  if (set.has(id)) return "checked"
  if (!propagate) return "unchecked"
  return descendantsOf(childrenOf(nodes), id).some((descendant) => set.has(descendant)) ? "mixed" : "unchecked"
}

/**
 * The checked ids after a press on `id`. With `propagate` (the default),
 * checking a parent checks everything under it, unchecking clears it, and
 * each parent above is checked exactly when all its children are; disabled
 * items keep their state.
 *
 * @category utils
 * @since 0.4.0
 */
export const toggleCheck = (
  nodes: ReadonlyArray<TreeNode>,
  selected: ReadonlyArray<string>,
  id: string,
  propagate = true
): ReadonlyArray<string> => {
  const set = new Set(selected)
  const on = !set.has(id)
  if (!propagate) {
    if (on) set.add(id)
    else set.delete(id)
    return nodes.filter((node) => set.has(node.id)).map((node) => node.id)
  }
  const children = childrenOf(nodes)
  const byId = new Map(nodes.map((node) => [node.id, node]))
  for (const target of [id, ...descendantsOf(children, id)]) {
    if (target !== id && byId.get(target)?.disabled === true) continue
    if (on) set.add(target)
    else set.delete(target)
  }
  // Each ancestor follows its children, nearest first.
  let parent = byId.get(id)?.parent ?? null
  while (parent !== null) {
    const kids = children.get(parent) ?? []
    if (kids.length > 0 && kids.every((kid) => set.has(kid))) set.add(parent)
    else set.delete(parent)
    parent = byId.get(parent)?.parent ?? null
  }
  // Ids that aren't in the tree, such as items not loaded yet, stay as they were.
  return [...selected.filter((x) => !byId.has(x) && set.has(x)), ...nodes.filter((n) => set.has(n.id)).map((n) => n.id)]
}

// ---------------------------------------------------------------------------
// State
// ---------------------------------------------------------------------------

/**
 * What `TreeViewState` needs: every node, the selection mode and the
 * selected ids, the open parents when the caller owns them (`null` when the
 * tree does, from `initialExpanded`), whether checks propagate, and the text
 * direction, which swaps Left and Right.
 *
 * @category schemas
 * @since 0.4.0
 */
export const TreeViewStateProps = Schema.Struct({
  nodes: Schema.Array(TreeNode),
  selection: TreeViewSelection,
  selected: Schema.Array(Schema.String),
  expanded: Schema.NullOr(Schema.Array(Schema.String)),
  initialExpanded: Schema.Array(Schema.String),
  propagate: Schema.Boolean,
  rtl: Schema.Boolean
})

/**
 * The props of `TreeViewState`.
 *
 * @category models
 * @since 0.4.0
 */
export type TreeViewStateProps = typeof TreeViewStateProps.Type

/**
 * The Model of `TreeViewState`: the focused item, its own open parents,
 * used when the caller gives none, and the typeahead buffer.
 *
 * @category schemas
 * @since 0.4.0
 */
export const TreeViewStateModel = Schema.Struct({
  active: Schema.NullOr(Schema.String),
  expanded: Schema.Array(Schema.String),
  typeahead: Typeahead.State
})

/**
 * The state `TreeViewState` keeps.
 *
 * @category models
 * @since 0.4.0
 */
export type TreeViewStateModel = typeof TreeViewStateModel.Type

/**
 * The messages of `TreeViewState`.
 *
 * @category events
 * @since 0.4.0
 */
export const TreeViewStateMessage = UiSchema.TaggedEnum({
  /** An item took focus. */
  FocusedItem: { id: Schema.String },
  /** An item was pressed, away from its expand icon. */
  ClickedItem: { id: Schema.String },
  /** A parent's expand icon was pressed. */
  ClickedExpand: { id: Schema.String },
  /** A key was pressed on the focused item. */
  PressedKey: { key: Schema.String },
  /** The typeahead pause ran out. */
  ElapsedTypeahead: {}
})

/**
 * A message `TreeViewState` handles.
 *
 * @category events
 * @since 0.4.0
 */
export type TreeViewStateMessage = typeof TreeViewStateMessage.Type

/**
 * The events of `TreeViewState`: `Expanded` (the open parents, and which of
 * them just opened), `Selected` (the selection asked for) and `Activated`
 * (an item acted on, in a tree without selection).
 *
 * @category events
 * @since 0.4.0
 */
export const TreeViewStateEvents = UiSchema.TaggedEnum({
  Expanded: { expanded: Schema.Array(Schema.String), opened: Schema.Array(Schema.String) },
  Selected: { selected: Schema.Array(Schema.String) },
  Activated: { id: Schema.String }
})

/**
 * An event `TreeViewState` emits.
 *
 * @category events
 * @since 0.4.0
 */
export type TreeViewStateEvents = typeof TreeViewStateEvents.Type

const Item = Html.ref("TreeView.item", "li")
const silent = () => Component.noop

const expandedOf = (props: TreeViewStateProps, model: TreeViewStateModel) => props.expanded ?? model.expanded

/** The item that is the tree's one tab stop. */
const tabStopOf = (
  props: TreeViewStateProps,
  visible: ReadonlyArray<TreeNode>,
  active: string | null
): string | null => {
  const has = (id: string | null | undefined) => id !== null && id !== undefined && visible.some((n) => n.id === id)
  if (has(active)) return active
  const selected = props.selection === "single" ? props.selected.find((id) => has(id)) : undefined
  return selected ?? visible[0]?.id ?? null
}

/**
 * The headless behaviour of a tree. Parts: `tree` (the `<ul>`), `item` (an
 * item's `<li>`, by id), `row` (what a press on an item hits) and `expand`
 * (a parent's expand icon); values `expanded` (the open parents),
 * `tabStop` and `labelId` (the id of an item's label, which names it).
 *
 * @category components
 * @since 0.4.0
 */
export const TreeViewState = Html.component({
  name: "TreeViewState",
  props: TreeViewStateProps,
  model: TreeViewStateModel,
  message: TreeViewStateMessage,
  events: TreeViewStateEvents
}).make({
  init: ($) => ({ active: null, expanded: $.props.initialExpanded, typeahead: Typeahead.initial }),
  update: ($, message) => {
    const props = $.props
    const expanded = expandedOf(props, $.model)
    const byId = new Map(props.nodes.map((node) => [node.id, node]))
    const visible = visibleNodes(props.nodes, expanded)

    // Opens and closes parents: the tree's own are set, the caller's asked for.
    const setOpen = (ids: ReadonlyArray<string>, open: boolean) => {
      const changing = ids.filter((id) => expanded.includes(id) !== open)
      if (changing.length === 0) return $.model
      const next = open ? [...expanded, ...changing] : expanded.filter((id) => !changing.includes(id))
      const event = TreeViewStateEvents.Expanded({ expanded: next, opened: open ? changing : [] })
      return props.expanded === null ? $.evolve({ expanded: () => next }).emit(event) : $.emit(event)
    }
    const toggle = (id: string) => setOpen([id], !expanded.includes(id))
    const focus = (id: string) => $.evolve({ active: () => id }).run(HtmlCommand.focus(Item.at(id), silent))
    // What a press or Enter does: select, check, or act.
    const press = (node: TreeNode) => {
      switch (props.selection) {
        case "single":
          return $.emit(TreeViewStateEvents.Selected({ selected: [node.id] }))
        case "multiple":
          return $.emit(
            TreeViewStateEvents.Selected({
              selected: toggleCheck(props.nodes, props.selected, node.id, props.propagate)
            })
          )
        case "none":
          return node.branch ? toggle(node.id) : $.emit(TreeViewStateEvents.Activated({ id: node.id }))
      }
    }

    return TreeViewStateMessage.match(message, {
      FocusedItem: ({ id }) => ($.model.active === id ? $.model : $.evolve({ active: () => id })),
      ClickedItem: ({ id }) => {
        const node = byId.get(id)
        return node === undefined || node.disabled ? $.model : press(node)
      },
      ClickedExpand: ({ id }) => {
        const node = byId.get(id)
        return node === undefined || node.disabled || !node.branch ? $.model : toggle(id)
      },
      ElapsedTypeahead: () => $.evolve({ typeahead: Typeahead.reset }),
      PressedKey: ({ key }) => {
        const node = byId.get($.model.active ?? "") ?? visible[0]
        if (node === undefined) return $.model
        const at = visible.findIndex((candidate) => candidate.id === node.id)
        const open = node.branch && expanded.includes(node.id)
        const inward = props.rtl ? "ArrowLeft" : "ArrowRight"
        const outward = props.rtl ? "ArrowRight" : "ArrowLeft"
        if (key === inward) {
          if (!node.branch || node.disabled) return $.model
          if (!open) return setOpen([node.id], true)
          const child = visible[at + 1]
          return child !== undefined && child.parent === node.id ? focus(child.id) : $.model
        }
        if (key === outward) {
          if (open && !node.disabled) return setOpen([node.id], false)
          return node.parent === null ? $.model : focus(node.parent)
        }
        if (key === "Enter" || key === " ") {
          if (node.disabled) return $.model
          if (key === " " && props.selection === "none") return $.model
          return press(node)
        }
        if (key === "*") {
          const siblings = props.nodes.filter((n) => n.parent === node.parent && n.branch && !n.disabled)
          return setOpen(
            siblings.map((n) => n.id),
            true
          )
        }
        const index = ListNavigation.target(key, { at, last: visible.length - 1, loop: "none" })
        if (index !== undefined) {
          const target = visible[index]
          return target === undefined || target.id === node.id ? $.model : focus(target.id)
        }
        const step = Typeahead.step($.model.typeahead, key, visible, at)
        const target = visible[step.index]
        const typed = $.evolve({ typeahead: () => step.state }).run(
          Typeahead.waitReset(() => TreeViewStateMessage.ElapsedTypeahead())
        )
        return target === undefined || target.id === node.id
          ? typed
          : typed.evolve({ active: () => target.id }).run(HtmlCommand.focus(Item.at(target.id), silent))
      }
    })
  },
  parts: (p, model) => {
    const props = p.props
    const expanded = expandedOf(props, model)
    const visible = visibleNodes(props.nodes, expanded)
    const tabStop = tabStopOf(props, visible, model.active)
    const typing = Typeahead.isTyping(model.typeahead)
    const keydown = (event: Html.KeyPayload) => {
      if (event.composing || event.alt || event.ctrl || event.meta) return undefined
      const navigation =
        ListNavigation.isKey({ ...event, shift: false }, "vertical") ||
        event.key === "ArrowLeft" ||
        event.key === "ArrowRight"
      const action = event.key === "Enter" || (event.key === " " && !typing) || event.key === "*"
      const typed = Typeahead.isPrintable(event)
      return navigation || action || typed ? TreeViewStateMessage.PressedKey({ key: event.key }) : undefined
    }
    return {
      expanded,
      tabStop,
      labelId: (id: string) => p.id("label", id),
      tree: p.part("ul", (b) =>
        b
          .attrs({
            role: "tree",
            "aria-multiselectable": props.selection === "multiple" ? "true" : undefined
          })
          .on("keydown", keydown, { preventDefault: true })
      ),
      item: p.part("li", (b, id: string) =>
        b
          .ref(Item.at(id))
          .attrs({ tabindex: tabStop === id ? "0" : "-1", "aria-labelledby": p.id("label", id) })
          .on("focus", TreeViewStateMessage.FocusedItem({ id }))
      ),
      row: p.part("div", (b, id: string) => b.on("click", TreeViewStateMessage.ClickedItem({ id }))),
      expand: p.part("span", (b, id: string) => b.on("click", TreeViewStateMessage.ClickedExpand({ id })))
    }
  }
})

// ---------------------------------------------------------------------------
// View
// ---------------------------------------------------------------------------

/**
 * The words a tree says, for another language.
 *
 * @category models
 * @since 0.4.0
 */
export interface TreeViewStrings {
  readonly loading: string
}

/**
 * The words of a tree in English.
 *
 * @category utils
 * @since 0.4.0
 */
export const englishStrings: TreeViewStrings = { loading: "Loading" }

/**
 * What a tree view takes.
 *
 * - `label`: the tree's accessible name.
 * - `items`: the top-level items, each with its children.
 * - `selection`: `none` (items act), `single` or `multiple` (checkboxes).
 * - `selected`, `onSelect`: the selected or checked ids, which the caller
 *   owns, and the message with the new list.
 * - `propagate`: in a multiple tree, checks reach the items under a parent
 *   and back up; `true` by default.
 * - `expanded`: the open parents, when the caller owns them; otherwise the
 *   tree does, starting from `initialExpanded`.
 * - `onExpand`: the open parents after a change, and which just opened.
 * - `onActivate`: a leaf acted on, in a tree without selection.
 * - `density`: 0 to −3, each 4dp denser, for people who opt in.
 * - `direction`: `rtl` swaps Left and Right, and turns the expand icons.
 * - `key`: tells apart two trees drawn by one component.
 *
 * @category models
 * @since 0.4.0
 */
export interface TreeViewOptions<M> {
  readonly key?: string | undefined
  readonly label: string
  readonly items: ReadonlyArray<TreeItem>
  readonly selection?: TreeViewSelection | undefined
  readonly selected?: ReadonlyArray<string> | undefined
  readonly onSelect?: ((selected: ReadonlyArray<string>) => M) | undefined
  readonly propagate?: boolean | undefined
  readonly expanded?: ReadonlyArray<string> | undefined
  readonly initialExpanded?: ReadonlyArray<string> | undefined
  readonly onExpand?: ((expanded: ReadonlyArray<string>, opened: ReadonlyArray<string>) => M) | undefined
  readonly onActivate?: ((id: string) => M) | undefined
  readonly density?: TreeViewDensity | undefined
  readonly direction?: "ltr" | "rtl" | undefined
  readonly strings?: Partial<TreeViewStrings> | undefined
}

type TreeViewParts = Parameters<NonNullable<Parameters<typeof TreeViewState>[1]["view"]>>[0]

const densityClass: { readonly [D in TreeViewDensity]: string | false } = {
  0: false,
  [-1]: "md-tree-view--density-1",
  [-2]: "md-tree-view--density-2",
  [-3]: "md-tree-view--density-3"
}

const checkAttr: { readonly [C in TreeCheck]: "true" | "false" | "mixed" } = {
  checked: "true",
  mixed: "mixed",
  unchecked: "false"
}

const draw = <M>(h: Html.H<M>, tree: TreeViewParts, options: TreeViewOptions<M>, nodes: ReadonlyArray<TreeNode>) => {
  const selection = options.selection ?? "none"
  const selected = options.selected ?? []
  const propagate = options.propagate !== false
  const strings = { ...englishStrings, ...options.strings }
  const open = new Set(tree.expanded)

  const checkbox = (check: TreeCheck) =>
    h.span
      .class("md-checkbox", "md-tree-view__checkbox")
      .attrs({
        "aria-hidden": "true",
        "data-checked": check === "checked" ? "" : undefined,
        "data-indeterminate": check === "mixed" ? "" : undefined
      })
      .children(
        h.span
          .class("md-checkbox__container")
          .children(
            h.span.class("md-checkbox__outline"),
            h.span.class("md-checkbox__background"),
            h.span
              .class("md-checkbox__icon")
              .children(
                h.span
                  .class("md-checkbox__mark")
                  .children(h.span.class("md-checkbox__short"), h.span.class("md-checkbox__long"))
              )
          )
      )

  const drawItem = (
    item: TreeItem,
    level: number,
    position: number,
    size: number
  ): Html.Element<M, Scope.Scope, Html.Events, HTMLLIElement, "li"> => {
    const branch = isBranch(item)
    const isOpen = branch && open.has(item.id)
    const check = selection === "multiple" ? checkOf(nodes, selected, item.id, propagate) : null
    const isSelected = selection === "single" && selected.includes(item.id)
    const disabled = item.disabled === true
    const loading = isOpen && item.loading === true
    const children = item.children ?? []
    return tree
      .item(h.li.key(item.id), item.id)
      .class("md-tree-view__item")
      .attrs({
        role: "treeitem",
        "aria-level": `${level}`,
        "aria-setsize": `${size}`,
        "aria-posinset": `${position}`,
        "aria-expanded": branch ? (isOpen ? "true" : "false") : undefined,
        "aria-selected": selection === "single" ? (isSelected ? "true" : "false") : undefined,
        "aria-checked": check === null ? undefined : checkAttr[check],
        "aria-disabled": disabled ? "true" : undefined
      })
      .style({ "--_level": `${level - 1}` })
      .children(
        tree
          .row(h.div, item.id)
          .class("md-tree-view__row", "md-interactive")
          .attr("data-disabled", disabled ? "" : undefined)
          .children(
            Ripple(h),
            h.span.class("md-tree-view__expand-space").attr("aria-hidden", "true"),
            check === null ? null : checkbox(check),
            item.icon === undefined ? null : Icon(h, item.icon).class("md-tree-view__icon"),
            h.span
              .class("md-tree-view__label", className("bodyLarge"))
              .attr("id", tree.labelId(item.id))
              .children(item.label),
            item.trailingText === undefined
              ? null
              : h.span.class("md-tree-view__trailing-text", className("labelSmall")).children(item.trailingText)
          ),
        branch
          ? tree
              .expand(h.span, item.id)
              .class("md-tree-view__expand")
              .attrs({ "aria-hidden": "true", "data-disabled": disabled ? "" : undefined })
              .children(Icon(h, "chevron_right").class("md-tree-view__expand-icon"))
          : null,
        branch
          ? Collapsible(h, {
              key: `group:${item.id}`,
              props: { open: isOpen },
              view: (collapsible) =>
                collapsible
                  .panel(h.ul.class("md-tree-view__group"))
                  ?.attrs({ role: "group", "aria-busy": loading ? "true" : undefined })
                  .children(
                    loading
                      ? h.li
                          .key("loading")
                          .class("md-tree-view__loading")
                          .attr("role", "none")
                          .style({ "--_level": `${level}` })
                          .children(
                            h.span.class("md-tree-view__expand-space").attr("aria-hidden", "true"),
                            h.span
                              .class("md-tree-view__loading-indicator")
                              .attr("aria-hidden", "true")
                              .children(LoadingIndicator(h, {})),
                            h.span.class("md-tree-view__label", className("bodyLarge")).children(strings.loading)
                          )
                      : children.map((child, index) => drawItem(child, level + 1, index + 1, children.length))
                  ) ?? h.text("")
            })
          : null
      )
  }

  return tree
    .tree(h.ul)
    .class("md-tree-view", densityClass[options.density ?? 0])
    .attrs({ "aria-label": options.label, dir: options.direction })
    .children(options.items.map((item, index) => drawItem(item, 1, index + 1, options.items.length)))
}

/**
 * A tree view of `items`: they act, are selected one at a time, or checked.
 *
 * @category components
 * @since 0.4.0
 */
export const TreeView = <M>(h: Html.H<M>, options: TreeViewOptions<M>) => {
  const nodes = flatten(options.items)
  const { onActivate, onExpand, onSelect } = options
  return TreeViewState(h, {
    key: options.key,
    props: {
      nodes,
      selection: options.selection ?? "none",
      selected: options.selected ?? [],
      expanded: options.expanded ?? null,
      initialExpanded: options.initialExpanded ?? [],
      propagate: options.propagate !== false,
      rtl: options.direction === "rtl"
    },
    onEmit: {
      Expanded: ({ expanded, opened }) => onExpand?.(expanded, opened),
      Selected: ({ selected }) => onSelect?.(selected),
      Activated: ({ id }) => onActivate?.(id)
    },
    view: (tree) => draw(h, tree, options, nodes)
  })
}
