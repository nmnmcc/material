// Films a transition: slows every CSS and Web animation down, performs one
// action, and lays the frames out side by side on a contact sheet, so the
// first and last frames of an entrance or exit can be looked at.
//
// Usage: node packages/gallery/conformance/film.ts <route> <out.png> \
//   [--setup <step>]... --act <step> --clip <selector|x,y,w,h> [--pad 16] \
//   [--times 0,16,33,50,75,100,150,200,300,400,600,900] [--scale 3] [--dark] \
//   [--rate 0.05] [--columns 4] [--width 1440] [--height 1000]
//
// A step is `click:<selector>`, `hover:<selector>`, `focus:<selector>`,
// `down:<selector>` (press and hold), `up`, `press:<key>`, `move:<x>,<y>`
// or `wait:<ms>`. Setup steps run at full speed and settle; the act step is
// the one filmed. Times are milliseconds of animation time after the act.
import { chromium, type Page } from "playwright"
import { createServer } from "vite"
import { parseArgs } from "node:util"

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    setup: { type: "string", multiple: true, default: [] },
    act: { type: "string" },
    clip: { type: "string" },
    pad: { type: "string", default: "16" },
    times: { type: "string", default: "0,16,33,50,75,100,150,200,300,400,600,900" },
    scale: { type: "string", default: "3" },
    rate: { type: "string", default: "0.05" },
    columns: { type: "string", default: "4" },
    width: { type: "string", default: "1440" },
    height: { type: "string", default: "1000" },
    dark: { type: "boolean", default: false }
  }
})
const [route = "", out = "film.png"] = positionals
if (!values.act || !values.clip) throw new Error("--act and --clip are required")

const run = async (page: Page, step: string) => {
  const at = step.indexOf(":")
  const verb = at < 0 ? step : step.slice(0, at)
  const rest = at < 0 ? "" : step.slice(at + 1)
  const point = async () => {
    const target = page.locator(rest).first()
    await target.scrollIntoViewIfNeeded()
    const box = (await target.boundingBox())!
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
  }
  switch (verb) {
    case "click":
      await point()
      await page.mouse.down()
      return page.mouse.up()
    case "hover":
      return point()
    case "focus":
      return page.locator(rest).first().focus()
    case "down":
      await point()
      return page.mouse.down()
    case "up":
      return page.mouse.up()
    case "press":
      return page.keyboard.press(rest)
    case "move": {
      const [x, y] = rest.split(",").map(Number)
      return page.mouse.move(x!, y!)
    }
    case "wait":
      return page.waitForTimeout(Number(rest))
    default:
      throw new Error(`unknown step ${step}`)
  }
}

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
const scale = Number(values.scale)
const page = await browser.newPage({
  viewport: { width: Number(values.width), height: Number(values.height) },
  colorScheme: values.dark ? "dark" : "light",
  deviceScaleFactor: scale
})
const errors: Array<string> = []
page.on("console", (m) => {
  if (m.type() === "error" || /\bERROR\b/.test(m.text())) errors.push(`${m.type()}: ${m.text()}`)
})
page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`))
await page.goto(`http://127.0.0.1:${port}/${route.includes("/") ? route : `demos/${route}`}`)
await page.waitForLoadState("networkidle")
await page.evaluate(() => document.fonts.ready)
for (const step of values.setup) {
  await run(page, step)
  await page.waitForTimeout(700)
}

// The clip is fixed before filming so that every frame shows the same region.
const pad = Number(values.pad)
const numbers = values.clip.split(",").map(Number)
let clip: { x: number; y: number; width: number; height: number }
const [left, top, width, height] = numbers
if (numbers.length === 4 && numbers.every(Number.isFinite)) {
  clip = { x: left!, y: top!, width: width!, height: height! }
} else {
  const target = page.locator(values.clip).first()
  if ((await target.count()) === 0 || !(await target.isVisible())) {
    // Not there yet (a popup about to open): run the act once to measure it,
    // then reload and set up again.
    await run(page, values.act)
    await page.waitForTimeout(900)
    await target.scrollIntoViewIfNeeded()
    const measured = (await target.boundingBox())!
    await page.reload()
    await page.waitForLoadState("networkidle")
    for (const step of values.setup) {
      await run(page, step)
      await page.waitForTimeout(700)
    }
    clip = measured
  } else {
    await target.scrollIntoViewIfNeeded()
    clip = (await target.boundingBox())!
  }
  clip = {
    x: Math.max(0, clip.x - pad),
    y: Math.max(0, clip.y - pad),
    width: clip.width + pad * 2,
    height: clip.height + pad * 2
  }
}

const frames: Array<{ label: string; png: string }> = []
const shoot = async (label: string) => frames.push({ label, png: (await page.screenshot({ clip })).toString("base64") })

const cdp = await page.context().newCDPSession(page)
const rate = Number(values.rate)
await cdp.send("Animation.enable")
await cdp.send("Animation.setPlaybackRate", { playbackRate: rate })
await shoot("before")
const started = Date.now()
await run(page, values.act)
for (const time of values.times.split(",").map(Number)) {
  const due = started + time / rate
  if (due > Date.now()) await page.waitForTimeout(due - Date.now())
  await shoot(`${time}ms (at ${Math.round((Date.now() - started) * rate)})`)
}
await cdp.send("Animation.setPlaybackRate", { playbackRate: 1 })
await page.waitForTimeout(1500)
await shoot("settled")

const columns = Math.min(Number(values.columns), frames.length)
const sheet = await browser.newPage({ viewport: { width: 400, height: 300 }, deviceScaleFactor: 1 })
await sheet.setContent(
  `<body style="margin:0;background:#808080;display:grid;gap:8px;padding:8px;width:max-content;` +
    `grid-template-columns:repeat(${columns},${Math.ceil(clip.width * scale)}px);font:16px monospace">` +
    frames
      .map(
        (f) =>
          `<figure style="margin:0"><figcaption style="background:#000;color:#fff;padding:2px 4px">${f.label}</figcaption>` +
          `<img style="display:block;width:100%" src="data:image/png;base64,${f.png}"></figure>`
      )
      .join("") +
    `</body>`
)
await sheet.screenshot({ path: out, fullPage: true })
console.log(errors.length ? errors.join("\n") : "no console errors")
await browser.close()
await server.close()
