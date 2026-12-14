/**
 * Back navigation inside a pane scaffold, as Compose's
 * `ThreePaneScaffoldPredictiveBackHandler`: while a pane replaces another
 * (`active`), the system's back leaves it. The handler adds a history entry,
 * so the back button, the back gesture and `history.back()` pop it, and a
 * `CloseWatcher`, so a close request (Escape, Android's back gesture) does
 * too, by going back past the entry. Where `CloseWatcher` is missing, an
 * Escape no one else handled is that request. When the pane goes for another
 * reason, its entry is taken back off the history; when a back leaves it in
 * place, it takes a new one.
 *
 * No engine reports the progress of a back gesture to a page (History,
 * Navigation and `CloseWatcher` all signal its end), so the pane leaves when
 * the gesture is released, with the scaffold's pane motion, where Compose
 * seeks its scaffold along the gesture.
 */
import { Effect, Queue, Schema, Stream } from "effect"
import { Mount } from "effect/ui"

const KEY = "md-pane-back"

// A history state that marks one handler's entry.
const marked = (state: unknown, marker: string): boolean =>
  typeof state === "object" && state !== null && KEY in state && state[KEY] === marker

interface Watcher {
  readonly destroy: () => void
}

// `new CloseWatcher()`, where the engine has one.
const watchClose = (view: Window, onClose: () => void): Watcher | undefined => {
  const Constructor: unknown = "CloseWatcher" in view ? view.CloseWatcher : undefined
  if (typeof Constructor !== "function") return undefined
  const watcher: unknown = Reflect.construct(Constructor, [])
  if (!(watcher instanceof EventTarget) || !("destroy" in watcher) || typeof watcher.destroy !== "function")
    return undefined
  const destroy = watcher.destroy.bind(watcher)
  watcher.addEventListener("close", onClose)
  return { destroy: () => destroy() }
}

let counter = 0

/**
 * Sends a value each time the system's back asks to leave the pane, while
 * `active`.
 */
export const HandleBack = Mount.makeStream(
  "HandleBack",
  { args: { active: Schema.Boolean } },
  (node: Element, args, changes) =>
    Stream.callback<void>(
      Effect.fnUntraced(function* (queue) {
        const view = node.ownerDocument.defaultView
        if (view === null) return
        const history = view.history
        const marker = `${Date.now()}-${counter++}`
        let entry = false
        let ignorePop = false
        let active = args.active
        let closed = false
        let watcher: Watcher | undefined
        const leave = () => {
          if (marked(history.state, marker)) history.back()
        }
        const escape = (event: KeyboardEvent) => {
          if (event.key === "Escape" && !event.defaultPrevented) leave()
        }
        const activate = () => {
          if (entry) return
          entry = true
          history.pushState({ ...(typeof history.state === "object" ? history.state : {}), [KEY]: marker }, "")
          watcher = watchClose(view, leave)
          if (watcher === undefined) view.addEventListener("keydown", escape)
        }
        const release = () => {
          watcher?.destroy()
          watcher = undefined
          view.removeEventListener("keydown", escape)
        }
        const deactivate = () => {
          if (!entry) return
          entry = false
          release()
          if (marked(history.state, marker)) {
            ignorePop = true
            history.back()
          }
        }
        const pop = () => {
          if (ignorePop) {
            ignorePop = false
            return
          }
          if (!entry || marked(history.state, marker)) return
          entry = false
          release()
          Queue.offerUnsafe(queue, undefined)
          // A back the caller does not act on leaves the pane in place: it
          // gets its entry again once the caller has drawn, so the next back
          // asks again instead of leaving the page.
          view.requestAnimationFrame(() =>
            view.setTimeout(() => {
              if (!closed && active) activate()
            }, 0)
          )
        }
        yield* Effect.acquireRelease(
          Effect.sync(() => {
            view.addEventListener("popstate", pop)
            if (args.active) activate()
          }),
          () =>
            Effect.sync(() => {
              closed = true
              view.removeEventListener("popstate", pop)
              deactivate()
            })
        )
        yield* changes.pipe(
          Stream.runForEach((next) =>
            Effect.sync(() => {
              active = next.active
              return active ? activate() : deactivate()
            })
          ),
          Effect.forkScoped
        )
      })
    )
)
