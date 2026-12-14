import "@nmnmcc/material/fonts.css"
import "@nmnmcc/material/styles.css"
import "@nmnmcc/material/extended/styles.css"
import "@nmnmcc/material/adaptive/styles.css"
import "@fontsource-variable/google-sans-code/index.css"
import "./demo.css"
import "./site.css"
import { Effect, Layer } from "effect"
import { Router } from "effect/ui"
import { BrowserHost, BrowserRouter } from "effect/ui/html"
import { SiteRoute } from "./routes.ts"
import { Site } from "./Site.ts"

BrowserHost.mount(Site, Router.props(SiteRoute), document.getElementById("app")!).pipe(
  Layer.provide(
    BrowserRouter.layer({
      routes: SiteRoute,
      ...(import.meta.env.BASE_URL === "/" ? {} : { base: import.meta.env.BASE_URL })
    })
  ),
  Layer.launch,
  Effect.runFork
)
