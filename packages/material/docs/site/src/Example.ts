/**
 * An embedded example: the live component, and its source behind a toggle so
 * a page reads as prose and demos first.
 */
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Button } from "@nmnmcc/material/Button"
import { Card } from "@nmnmcc/material/Card"
import { Divider } from "@nmnmcc/material/Divider"
import { examples, exampleSources } from "./content.ts"
import { highlight } from "./Highlight.ts"
import { Code } from "./Code.ts"

const ExampleMessage = UiSchema.TaggedEnum({ ToggledSource: { open: Schema.Boolean } })

export const Example = Html.component({
  name: "DocExample",
  props: Schema.Struct({ id: Schema.String }),
  model: Schema.Struct({ open: Schema.Boolean }),
  message: ExampleMessage
}).make({
  init: () => ({ open: false }),
  update: {
    ToggledSource: ($, { open }) => $.evolve({ open: () => open })
  },
  view: (h, model) => {
    const id = h.props.id
    const view = examples.get(id)
    return Card(h, { variant: "outlined" })
      .class("doc-example")
      .attr("data-example", id)
      .children(
        h.div.class("doc-example__live").children(view === undefined ? h.p(`No example ${id}`) : view(h, { key: id })),
        h.div.class("doc-example__bar").children(
          Button(h, {
            label: model.open ? "Hide code" : "Show code",
            icon: "code",
            color: "text",
            size: "extraSmall",
            onPress: ExampleMessage.ToggledSource({ open: !model.open })
          }).attrs({ "aria-expanded": model.open ? "true" : "false" })
        ),
        model.open ? Divider(h, {}) : null,
        model.open ? Code(h, highlight(exampleSources.get(id) ?? "", "ts"), "ts") : null
      )
  }
})
