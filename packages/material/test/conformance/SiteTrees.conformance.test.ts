// The documentation site shows whatever nests as a tree view, and what is flat
// as a list (spec/extended/tree-view/guidelines.md): components in their
// categories, the API reference's groups, modules, categories and exports, and
// "On this page" where headings nest. The page shown is selected, and a
// heading scrolls into view on its page, from the side pane or, in compact
// windows, a side sheet. The guides, one flat list, stay a navigation drawer.
import { assert, layer } from "@effect/vitest"
import { Effect } from "effect"
import { Gallery, navigate } from "./Gallery.ts"

type Page = Gallery["Service"]["page"]

/** Opens a page of the site, beside the demos the gallery serves. */
const visit = (page: Page, path: string) => Effect.promise(() => navigate(page, new URL(path, page.url()).href))

const tree = (page: Page) => page.getByRole("tree", { name: "API reference" })
const item = (page: Page, name: string) => tree(page).getByRole("treeitem", { name, exact: true })

/** Opens an item of the tree from its expand icon, then picks one of its items. */
const pickUnder = (page: Page, parent: string, name: string) =>
  Effect.promise(async () => {
    const open = item(page, parent)
    if ((await open.getAttribute("aria-expanded")) === "false") await open.locator("> .md-tree-view__expand").click()
    await open.getByRole("treeitem", { name, exact: true }).locator("> .md-tree-view__row .md-tree-view__label").click()
  })

/** Waits for a heading to rest near the top of the window. */
const headingTop = (page: Page, id: string) =>
  Effect.promise(async () => {
    await page.waitForFunction((target) => {
      const top = document.getElementById(target)?.getBoundingClientRect().top
      return top !== undefined && top >= 0 && top < 200
    }, id)
    return page.locator(`#${id}`).evaluate((el) => el.getBoundingClientRect().top)
  })

layer(Gallery.layer)("Site trees", (it) => {
  it.effect("components: their categories open, the one shown selected, a press leads to another", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("chat")
      yield* visit(g.page, "/components/button/overview")
      const components = g.page.getByRole("tree", { name: "Components" })
      const named = (name: string) => components.getByRole("treeitem", { name, exact: true })
      assert.strictEqual(yield* Effect.promise(() => named("Actions").getAttribute("aria-expanded")), "true")
      assert.strictEqual(yield* Effect.promise(() => named("Containment").getAttribute("aria-expanded")), "true")
      assert.strictEqual(yield* Effect.promise(() => named("Buttons").getAttribute("aria-selected")), "true")
      // A category's press opens or closes it, and leads nowhere.
      yield* Effect.promise(() => named("Containment").locator("> .md-tree-view__row .md-tree-view__label").click())
      assert.strictEqual(yield* Effect.promise(() => named("Containment").getAttribute("aria-expanded")), "false")
      assert.match(g.page.url(), /\/components\/button\/overview$/)
      yield* Effect.promise(() => named("Containment").locator("> .md-tree-view__row .md-tree-view__label").click())
      yield* Effect.promise(() => named("Carousel").locator("> .md-tree-view__row .md-tree-view__label").click())
      yield* Effect.promise(() => g.page.waitForURL(/\/components\/carousel\/overview$/))
      assert.strictEqual(yield* Effect.promise(() => named("Carousel").getAttribute("aria-selected")), "true")
    })
  )

  it.effect("on this page: a tree where headings nest that scrolls to the one picked, a list where they don't", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("chat")
      yield* visit(g.page, "/components/carousel/overview")
      const headings = g.page.getByRole("tree", { name: "Headings" })
      const showAll = headings.getByRole("treeitem", { name: "Show all", exact: true })
      assert.strictEqual(
        yield* Effect.promise(() =>
          headings.getByRole("treeitem", { name: "Accessibility", exact: true }).getAttribute("aria-expanded")
        ),
        "true"
      )
      yield* Effect.promise(() => showAll.locator("> .md-tree-view__row .md-tree-view__label").click())
      yield* headingTop(g.page, "show-all")
      assert.strictEqual(yield* Effect.promise(() => showAll.getAttribute("aria-selected")), "true")
      yield* visit(g.page, "/components/button/overview")
      assert.strictEqual(yield* Effect.promise(() => g.page.getByRole("tree", { name: "Headings" }).count()), 0)
      assert.isAbove(
        yield* Effect.promise(() => g.page.getByRole("navigation", { name: "On this page" }).getByRole("link").count()),
        1
      )
    })
  )

  it.effect("guides: one flat list, a navigation drawer and no tree", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("chat")
      yield* visit(g.page, "/guides/getting-started")
      assert.strictEqual(yield* Effect.promise(() => g.page.locator(".site-drawer [role=tree]").count()), 0)
      assert.isAbove(yield* Effect.promise(() => g.page.locator(".site-drawer .md-navigation-drawer").count()), 0)
    })
  )

  it.effect("selects the module shown, opened in its group, and scrolls to an export on it", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("chat")
      yield* visit(g.page, "/api/Color")
      assert.strictEqual(yield* Effect.promise(() => item(g.page, "Foundations").getAttribute("aria-expanded")), "true")
      assert.strictEqual(yield* Effect.promise(() => item(g.page, "Color").getAttribute("aria-selected")), "true")
      yield* pickUnder(g.page, "schemas", "ColorRole")
      yield* headingTop(g.page, "colorrole")
      assert.strictEqual(yield* Effect.promise(() => item(g.page, "ColorRole").getAttribute("aria-selected")), "true")
    })
  )

  it.effect("goes to another module's page for its export, then scrolls to it", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* g.open("chat")
      yield* visit(g.page, "/api/Color")
      yield* Effect.promise(async () => {
        const shape = item(g.page, "Shape")
        await shape.locator("> .md-tree-view__expand").click()
        const models = shape.getByRole("treeitem", { name: "models", exact: true })
        await models.locator("> .md-tree-view__expand").click()
        await models
          .getByRole("treeitem", { name: "Corner (type alias)", exact: true })
          .locator("> .md-tree-view__row .md-tree-view__label")
          .click()
        await g.page.waitForURL(/\/api\/Shape$/)
      })
      yield* headingTop(g.page, "corner-type-alias")
    })
  )

  it.effect("opens in a side sheet from the top app bar's menu in compact windows", () =>
    Effect.gen(function* () {
      const g = yield* Gallery
      yield* Effect.promise(() => g.page.setViewportSize({ width: 400, height: 900 }))
      yield* g.open("chat")
      yield* visit(g.page, "/api/Color")
      yield* Effect.promise(() => g.page.getByRole("button", { name: "Pages" }).click())
      yield* Effect.promise(() => g.page.getByRole("dialog", { name: "API" }).waitFor())
      yield* pickUnder(g.page, "schemas", "Hex")
      yield* headingTop(g.page, "hex")
      yield* Effect.promise(() => g.page.getByRole("dialog", { name: "API" }).waitFor({ state: "hidden" }))
      yield* Effect.promise(() => g.page.setViewportSize({ width: 1440, height: 1000 }))
    })
  )
})
