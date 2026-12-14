// The production build, targeted at the support floor: it starts without
// errors and the theme still switches (README.md, Browser support).
import { assert, describe, it } from "@effect/vitest"
import { Effect } from "effect"
import { build, preview } from "vite"
import { engine, settleMotion } from "./Gallery.ts"

const root = new URL("../../docs/", import.meta.url).pathname

const site = Effect.gen(function* () {
  const server = yield* Effect.acquireRelease(
    Effect.promise(async () => {
      // Preview serves `build.outDir`, so both must name the same directory.
      const options = {
        root,
        configFile: `${root}vite.config.ts`,
        logLevel: "error" as const,
        build: { outDir: "../dist/docs-test", emptyOutDir: true }
      }
      await build(options)
      return preview({ ...options, preview: { port: 0, host: "127.0.0.1" } })
    }),
    (running) => Effect.promise(() => running.close())
  )
  const browserType = yield* engine
  const browser = yield* Effect.acquireRelease(
    Effect.promise(() => browserType.launch()),
    (launched) => Effect.promise(() => launched.close())
  )
  const address = server.httpServer.address()
  const port = typeof address === "object" && address !== null ? address.port : 0
  return { browser, url: `http://127.0.0.1:${port}/demos/buttons` }
})

describe("production build", () => {
  it.live(
    "runs and switches theme",
    () =>
      Effect.gen(function* () {
        const { browser, url } = yield* site
        yield* Effect.promise(async () => {
          const page = await browser.newPage({ colorScheme: "light" })
          const errors: Array<string> = []
          page.on("pageerror", (error) => errors.push(error.message))
          page.on("console", (message) => {
            if (message.type() === "error" || /\bERROR\b/.test(message.text())) errors.push(message.text())
          })
          // Firefox now and then never reports the load event; drawing is what counts here.
          await page.goto(url, { waitUntil: "commit" })
          const surface = () =>
            page.locator(".demo-frame").evaluate((element) => getComputedStyle(element).backgroundColor)
          // If the page never draws, say what it showed and logged instead of only timing out.
          const lightButton = page.getByRole("button", { name: "Light", exact: true })
          const drawn = await lightButton.waitFor({ timeout: 30_000 }).then(
            () => true,
            () => false
          )
          if (!drawn) {
            const body = await page.evaluate(() => document.body.innerHTML.slice(0, 600))
            assert.fail(`the demo page did not draw\nerrors: ${errors.join("\n")}\nbody: ${body}`)
          }
          await lightButton.click()
          const light = await surface()
          await page.getByRole("button", { name: "Dark", exact: true }).click()
          await settleMotion(page)
          assert.notStrictEqual(await surface(), light, "dark mode changes the surface")
          assert.deepStrictEqual(errors, [])
        })
      }),
    180_000
  )
})
