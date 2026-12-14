/**
 * The site's addresses. `/extended` holds components Material 3 has no page
 * for. `/demos/<id>` is a bare page of every variant of a
 * component, which the conformance specs measure.
 */
import { Schema } from "effect"
import { Route } from "effect/ui"

/** The tabs of a component page. */
export const ComponentTab = Schema.Literals(["overview", "api", "demo"])
export type ComponentTab = typeof ComponentTab.Type

export const SiteRoute = Route.union({
  Home: Route.make("/"),
  Guide: Route.make("/guides/:slug", { params: { slug: Schema.String } }),
  Components: Route.make("/components"),
  Component: Route.make("/components/:slug/:tab", { params: { slug: Schema.String, tab: ComponentTab } }),
  Extended: Route.make("/extended"),
  ExtendedComponent: Route.make("/extended/:slug/:tab", { params: { slug: Schema.String, tab: ComponentTab } }),
  Api: Route.make("/api"),
  ApiModule: Route.make("/api/:module", { params: { module: Schema.String } }),
  Demo: Route.make("/demos/:id", { params: { id: Schema.String } }),
  NotFound: Route.make("/*")
})
export type SiteRoute = typeof SiteRoute.Type
