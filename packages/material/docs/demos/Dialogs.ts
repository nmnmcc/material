import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html as H } from "effect/ui/html"
import { Button } from "@nmnmcc/material/Button"
import { Checkbox } from "@nmnmcc/material/Checkbox"
import { Dialog } from "@nmnmcc/material/Dialog"
import { List, ListItemLabel, ListMonogram } from "@nmnmcc/material/List"
import { className } from "@nmnmcc/material/Typography"
import { DemoPage, DemoSection } from "./DemoPage.ts"

const Which = Schema.Literals([
  "basic",
  "hero",
  "alert",
  "list",
  "scrollable",
  "fullScreen",
  "fullScreenActionBar",
  "unsaved"
])
type Which = typeof Which.Type

const DialogsDemoMessage = UiSchema.TaggedEnum({
  ClickedOpen: { which: Which },
  ClickedDismiss: {},
  RequestedCloseDialog: { reason: Schema.String },
  ToggledContact: { name: Schema.String },
  ClickedDiscard: {}
})

const contacts = [
  "Alex",
  "Blake",
  "Casey",
  "Drew",
  "Emerson",
  "Finley",
  "Gray",
  "Harper",
  "Indigo",
  "Jordan",
  "Kai",
  "Logan"
]

const loremShort =
  "A dialog is a type of modal window that appears in front of app content to provide critical information, or prompt for a decision to be made."

export const DialogsDemo = H.component({
  name: "DialogsDemo",
  model: Schema.Struct({
    open: Schema.NullOr(Which),
    picked: Schema.Array(Schema.String),
    log: Schema.String
  }),
  message: DialogsDemoMessage
}).make({
  init: () => ({ open: null, picked: ["Alex"], log: "" }),
  update: {
    ClickedOpen: ($, { which }) => $.evolve({ open: which }),
    ClickedDismiss: ($) => $.evolve({ open: null, log: "Closed by an action" }),
    // The unsaved-changes dialog refuses presses on the scrim.
    RequestedCloseDialog: ($, { reason }) =>
      $.model.open === "unsaved" && reason === "outside-press"
        ? $.evolve({ log: "Refused a close request: outside-press" })
        : $.evolve({ open: null, log: `Closed on request: ${reason}` }),
    ToggledContact: ($, { name }) =>
      $.evolve({ picked: (p) => (p.includes(name) ? p.filter((n) => n !== name) : [...p, name]) }),
    ClickedDiscard: ($) => $.evolve({ open: null, log: "Discarded" })
  },
  view: (h, model) => {
    const onEmit = {
      RequestedClose: ({ reason }: { readonly reason: string }) => DialogsDemoMessage.RequestedCloseDialog({ reason }),
      Settled: () => undefined
    }
    const open = (which: Which, label: string) =>
      Button(h, { label, color: "tonal", onPress: DialogsDemoMessage.ClickedOpen({ which }) }).attrs({
        "data-demo": `open-${which}`
      })
    const cancel = (label = "Cancel") =>
      Button(h, { label, color: "text", onPress: DialogsDemoMessage.ClickedDismiss() })
    // The kit's list dialogs: a baseline list of one line rows, monogram and checkbox.
    const list = (names: ReadonlyArray<string>) =>
      List(h, { style: "baseline", label: "Contacts" }).children(
        names.map((name) =>
          ListItemLabel(h, {
            headline: name,
            leading: [ListMonogram(h, { initial: name[0]! })],
            trailing: [
              Checkbox(h, {
                key: name,
                checked: model.picked.includes(name),
                onToggle: () => DialogsDemoMessage.ToggledContact({ name })
              })
            ]
          })
        )
      )
    return DemoPage(h, { title: "Dialogs" }).children(
      DemoSection(h, {
        title: "Basic dialogs",
        children: [
          open("basic", "Basic"),
          open("hero", "With hero icon"),
          open("alert", "Alert"),
          open("unsaved", "Refuses scrim close")
        ]
      }),
      DemoSection(h, {
        title: "List dialogs",
        children: [open("list", "List"), open("scrollable", "Scrollable list")]
      }),
      DemoSection(h, {
        title: "Full-screen dialog",
        children: [open("fullScreen", "Full screen"), open("fullScreenActionBar", "With bottom action bar")]
      }),
      h.p.attr("role", "status").attr("data-demo", "log").children(model.log),
      Dialog(h, {
        key: "basic",
        props: { open: model.open === "basic", headline: "Basic dialog title", supportingText: loremShort },
        slots: { actions: [cancel(), cancel("Action")] },
        onEmit
      }),
      Dialog(h, {
        key: "hero",
        props: {
          open: model.open === "hero",
          icon: "mobile_check",
          headline: "Reset settings?",
          supportingText: "This will reset your app preferences back to their default settings."
        },
        slots: { actions: [cancel(), cancel("Accept")] },
        onEmit
      }),
      Dialog(h, {
        key: "alert",
        props: {
          open: model.open === "alert",
          alert: true,
          icon: "delete",
          headline: "Discard draft?",
          supportingText: "Your draft will be lost."
        },
        slots: {
          actions: [
            cancel().attr("autofocus", ""),
            Button(h, { label: "Discard", color: "text", onPress: DialogsDemoMessage.ClickedDiscard() })
          ]
        },
        onEmit
      }),
      Dialog(h, {
        key: "unsaved",
        props: {
          open: model.open === "unsaved",
          headline: "Unsaved changes",
          supportingText: "A press on the scrim is refused; Escape or a button closes this dialog."
        },
        slots: { actions: [cancel("Keep editing"), cancel("Discard")] },
        onEmit
      }),
      Dialog(h, {
        key: "list",
        props: {
          open: model.open === "list",
          headline: "Share with",
          supportingText: "Pick who can see this album.",
          flush: true
        },
        slots: { content: list(contacts.slice(0, 3)), actions: [cancel(), cancel("Share")] },
        onEmit
      }),
      Dialog(h, {
        key: "scrollable",
        props: {
          open: model.open === "scrollable",
          headline: "Share with",
          supportingText: "Pick who can see this album.",
          flush: true
        },
        slots: { content: list(contacts), actions: [cancel(), cancel("Share")] },
        onEmit
      }),
      Dialog(h, {
        key: "fullScreen",
        props: { open: model.open === "fullScreen", variant: "fullScreen", headline: "New event" },
        slots: {
          content: [
            h.p.class(className("bodyLarge")).children("Full-screen dialogs fill the window on compact screens."),
            ...Array.from({ length: 30 }, (_, i) => h.p.key(`p${i}`).children(`Event detail line ${i + 1}`))
          ],
          actions: [cancel("Save")]
        },
        onEmit
      }),
      Dialog(h, {
        key: "fullScreenActionBar",
        props: { open: model.open === "fullScreenActionBar", variant: "fullScreen", headline: "New event" },
        slots: {
          content: Array.from({ length: 30 }, (_, i) => h.p.key(`p${i}`).children(`Event detail line ${i + 1}`)),
          actions: [cancel("Save")],
          actionBar: [cancel("Discard"), cancel("Save as draft")]
        },
        onEmit
      })
    )
  }
})
