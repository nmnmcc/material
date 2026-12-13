// Screenshots a gallery route in Chromium, starting its own Vite server.
// Usage: node packages/gallery/conformance/shot.ts <route> <out.png> [light|dark] [selector] [width]
// Prints console errors. With a selector, shoots only the first match.
import { Schema } from "effect"
import { chromium } from "playwright"
import { createServer } from "vite"

const [route = "", out = "shot.png", scheme = "light", selector, width = "1440"] = process.argv.slice(2)
const server = await createServer({
  root: new URL("../../docs/", import.meta.url).pathname,
  configFile: new URL("../../docs/vite.config.ts", import.meta.url).pathname,
  logLevel: "error",
  server: { port: 0, host: "127.0.0.1", hmr: false, watch: null }
})
await server.listen()
const address = server.httpServer?.address()
const port = typeof address === "object" && address !== null ? address.port : 0
const browser = await chromium.launch()
const page = await browser.newPage({
  viewport: { width: Number(width), height: 1000 },
  colorScheme: Schema.decodeUnknownSync(Schema.Literals(["light", "dark"]))(scheme),
  deviceScaleFactor: 2
})
const errors: Array<string> = []
page.on("console", (m) => {
  // Effect reports a failed render through its logger, at the `log` level.
  if (m.type() === "error" || m.type() === "warning" || /\bERROR\b/.test(m.text()))
    errors.push(`${m.type()}: ${m.text()}`)
})
page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`))
await page.goto(`http://127.0.0.1:${port}/${route.includes("/") ? route : `demos/${route}`}`)
await page.waitForLoadState("networkidle")
await page.evaluate(() => document.fonts.ready)
await page.waitForTimeout(300)
if (selector) await page.locator(selector).first().screenshot({ path: out })
else await page.screenshot({ path: out, fullPage: true })
console.log(errors.length ? errors.join("\n") : "no console errors")
await browser.close()
await server.close()
