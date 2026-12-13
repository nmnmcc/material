// Text field: names, descriptions, states and events.
import { layer } from "@effect/vitest"
import { Effect, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { HtmlLocator, HtmlPlay } from "effect/ui/html/testing"
import { Locator, TestHost } from "effect/ui/testing"
import { TextField } from "../src/components/TextField/TextField.ts"

const DemoMessage = UiSchema.TaggedEnum({
  UpdatedName: { value: Schema.String },
  UpdatedBio: { value: Schema.String },
  UpdatedPassword: { value: Schema.String },
  ClearedName: {},
  ToggledPassword: {},
  LeftEmail: {}
})

const Demo = Html.component({
  name: "Demo",
  props: Schema.Struct({ disabled: Schema.Boolean }),
  model: Schema.Struct({
    name: Schema.String,
    bio: Schema.String,
    password: Schema.String,
    visible: Schema.Boolean,
    emailTouched: Schema.Boolean
  }),
  message: DemoMessage
}).make({
  init: () => ({ name: "", bio: "", password: "secret", visible: false, emailTouched: false }),
  update: {
    UpdatedName: ($, { value }) => $.evolve({ name: () => value }),
    UpdatedBio: ($, { value }) => $.evolve({ bio: () => value }),
    UpdatedPassword: ($, { value }) => $.evolve({ password: () => value }),
    ClearedName: ($) => $.evolve({ name: () => "" }),
    ToggledPassword: ($) => $.evolve({ visible: (visible) => !visible }),
    LeftEmail: ($) => $.evolve({ emailTouched: () => true })
  },
  view: (h, model) =>
    h.div(
      TextField(h, {
        key: "name",
        label: "Name",
        value: model.name,
        required: true,
        supportingText: "As on your passport",
        maxLength: 10,
        counter: true,
        disabled: h.props.disabled,
        leading: "person",
        trailing:
          model.name === "" ? undefined : { icon: "cancel", label: "Clear name", onPress: DemoMessage.ClearedName() },
        onUpdate: (value) => DemoMessage.UpdatedName({ value })
      }),
      TextField(h, {
        key: "email",
        style: "outlined",
        label: "Email",
        type: "email",
        value: "",
        error: model.emailTouched,
        errorText: "Enter an email address",
        onBlur: DemoMessage.LeftEmail()
      }),
      TextField(h, {
        key: "password",
        label: "Password",
        type: model.visible ? "text" : "password",
        value: model.password,
        trailing: {
          icon: model.visible ? "visibility_off" : "visibility",
          label: "Show password",
          pressed: model.visible,
          onPress: DemoMessage.ToggledPassword()
        },
        onUpdate: (value) => DemoMessage.UpdatedPassword({ value })
      }),
      TextField(h, {
        key: "bio",
        label: "Bio",
        value: model.bio,
        multiline: true,
        rows: 2,
        readOnly: h.props.disabled,
        onUpdate: (value) => DemoMessage.UpdatedBio({ value })
      }),
      TextField(h, { key: "search", ariaLabel: "Search", placeholder: "Search", value: "" }),
      h.output.children(`name=${model.name} bio=${model.bio}`)
    )
})

const name = HtmlLocator.role("textbox", { name: "Name" })
const email = HtmlLocator.role("textbox", { name: "Email" })
const bio = HtmlLocator.role("textbox", { name: "Bio" })
const clear = HtmlLocator.role("button", { name: "Clear name" })
const show = HtmlLocator.role("button", { name: "Show password" })

layer(TestHost.layer(), { buildPerTest: true })("TextField", (it) => {
  it.effect("is a textbox named by its label that reports what is typed", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Demo, { disabled: false })
      yield* play.expect(name).toHaveAttributes({ type: "text", required: "", maxlength: "10" })
      yield* play.type(name, "Ada")
      yield* play.expect(Locator.text("name=Ada bio=")).toExist()
      yield* play.expect(name).toHaveValue("Ada")
    })
  )

  it.effect("describes the field with its supporting text and counter", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Demo, { disabled: false })
      yield* play.type(name, "Ada")
      yield* play.expect(Locator.text("As on your passport")).toExist()
      yield* play.expect(Locator.text("3 / 10")).toExist()
      yield* play.expect(Locator.text("Character count, ")).toExist()
      // The supporting text and the counter both describe the field.
      yield* play.expect(name).toHaveAttribute("aria-describedby", /description.*counter|counter.*description/)
    })
  )

  it.effect("a required field shows its marker, hidden from assistive technology", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Demo, { disabled: false })
      yield* play
        .expect(Locator.and(Locator.className("md-text-field__required"), Locator.attr("aria-hidden", "true")))
        .toHaveCount(2)
    })
  )

  it.effect("marks an error as invalid and announces the error text", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Demo, { disabled: false })
      yield* play.expect(email).toHaveAttribute("type", "email")
      yield* play.expect(HtmlLocator.role("alert")).toBeAbsent()
      yield* play.focus(email)
      yield* play.blur(email)
      yield* play.expect(email).toHaveAttribute("aria-invalid", "true")
      yield* play.expect(HtmlLocator.role("alert")).toHaveText("Enter an email address")
      yield* play.expect(Locator.className("md-text-field__error-icon")).toHaveCount(1)
    })
  )

  it.effect("writes focus and value to the root for the label to float", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Demo, { disabled: false })
      const root = Locator.and(Locator.className("md-text-field--outlined"), Locator.className("md-text-field"))
      yield* play.expect(root).toHaveAttribute("data-focused", false)
      yield* play.focus(email)
      yield* play.expect(root).toHaveAttribute("data-focused", "")
      yield* play.type(name, "Ada")
      yield* play.expect(Locator.inside(Locator.className("md-text-field"), Locator.attr("data-filled", ""))).toExist()
    })
  )

  it.effect("a trailing action is a named button that sends its message", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Demo, { disabled: false })
      yield* play.expect(clear).toBeAbsent()
      yield* play.type(name, "Ada")
      yield* play.click(clear)
      yield* play.expect(Locator.text("name= bio=")).toExist()
    })
  )

  it.effect("a password toggle reports its state with aria-pressed", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Demo, { disabled: false })
      const password = HtmlLocator.label("Password")
      yield* play.expect(password).toHaveAttribute("type", "password")
      yield* play.expect(show).toHaveAttribute("aria-pressed", "false")
      yield* play.click(show)
      yield* play.expect(show).toHaveAttribute("aria-pressed", "true")
      yield* play.expect(password).toHaveAttribute("type", "text")
    })
  )

  it.effect("multi-line is a textarea that reports what is typed", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Demo, { disabled: false })
      yield* play.expect(bio).toHaveAttribute("rows", "2")
      yield* play.type(bio, "Line one\nLine two")
      yield* play.expect(Locator.text("name= bio=Line one\nLine two")).toExist()
    })
  )

  it.effect("disabled and read-only fields", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Demo, { disabled: true })
      yield* play.expect(name).toBeDisabled()
      yield* play.expect(bio).toHaveAttribute("readonly", "")
    })
  )

  it.effect("a field without a label is named by ariaLabel", () =>
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Demo, { disabled: false })
      yield* play.expect(HtmlLocator.role("textbox", { name: "Search" })).toHaveAttribute("placeholder", "Search")
    })
  )
})
