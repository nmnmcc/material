// Chat foundations: the spec tokens, and how messages fall into days and
// groups. Values from spec/extended/chat/specs.md and guidelines.md.
import { readFileSync } from "node:fs"
import { assert, describe, it } from "@effect/vitest"
import { type ChatMessage, dayOf, groupMessages, spec } from "../../src/extended/components/Chat/Chat.ts"

interface Token {
  readonly reference?: string
  readonly value?: string | number
}

const tokens: Readonly<Record<string, Token>> = JSON.parse(
  readFileSync(new URL("../../spec/extended/tokens/md.comp.chat.json", import.meta.url), "utf8")
).tokens

const token = (name: string) => tokens[`md.comp.chat.${name}`]

describe("Chat spec", () => {
  it("matches every measurement token", () => {
    const pairs: ReadonlyArray<readonly [string, number]> = [
      ["conversation.padding", spec.padding],
      ["bubble.top-space", spec.bubblePaddingBlock],
      ["bubble.bottom-space", spec.bubblePaddingBlock],
      ["bubble.leading-space", spec.bubblePaddingInline],
      ["bubble.trailing-space", spec.bubblePaddingInline],
      ["bubble.min-height", spec.bubbleMinHeight],
      ["bubble.max-width", spec.bubbleMaxWidth],
      ["bubble.max-width.fraction", spec.bubbleMaxFraction],
      ["bubble.shape", spec.bubbleShape],
      ["bubble.joined.shape", spec.joinedShape],
      ["group.between-space", spec.groupGap],
      ["group.space", spec.groupSpace],
      ["avatar.size", spec.avatarSize],
      ["avatar.trailing-space", spec.avatarSpace],
      ["typing.bubble.width", spec.typingWidth],
      ["typing.indicator.size", spec.typingIndicatorSize],
      ["jump.threshold", spec.jumpThreshold],
      ["composer.field.min-height", spec.composerMinHeight],
      ["composer.field.shape", spec.composerShape],
      ["composer.text.max-lines", spec.composerMaxLines]
    ]
    for (const [name, value] of pairs) assert.strictEqual(token(name)?.value, value, name)
  })

  it("takes its shapes, gap, avatar and field from Material tokens", () => {
    assert.strictEqual(token("bubble.shape")?.reference, "md.sys.shape.corner.large-increased")
    assert.strictEqual(token("bubble.joined.shape")?.reference, "md.sys.shape.corner.extra-small")
    assert.strictEqual(token("group.between-space")?.reference, "md.comp.list.segmented.gap")
    assert.strictEqual(token("avatar.size")?.reference, "md.comp.list.list-item.leading-avatar.size")
    assert.strictEqual(token("composer.field.color")?.reference, "md.comp.search-bar.container.color")
    assert.strictEqual(token("outgoing.bubble.color")?.reference, "md.sys.color.primary")
    assert.strictEqual(token("incoming.bubble.color")?.reference, "md.sys.color.surface-container-high")
    assert.strictEqual(token("bubble.label-text.type")?.reference, "md.sys.typescale.body-large")
  })
})

const minute = 60 * 1000
const message = (id: string, author: string, time: number): ChatMessage => ({ id, author, text: id, time })
const ids = (days: ReturnType<typeof groupMessages>) =>
  days.map((day) => [day.day, day.groups.map((group) => group.messages.map((m) => m.id))])

describe("Chat groups", () => {
  it("reads the calendar day in the time zone", () => {
    const time = Date.UTC(2026, 11, 14, 23, 30)
    assert.strictEqual(dayOf(time, "UTC"), "2026-12-14")
    assert.strictEqual(dayOf(time, "Asia/Tokyo"), "2026-12-15")
    assert.strictEqual(dayOf(time, "America/Los_Angeles"), "2026-12-14")
  })

  it("joins an author's messages less than 5 minutes apart, and starts a group otherwise", () => {
    const t = Date.UTC(2026, 11, 14, 9, 0)
    const days = groupMessages(
      [
        message("a", "ali", t),
        message("b", "ali", t + 4 * minute),
        // 5 minutes after the one before: a new group.
        message("c", "ali", t + 9 * minute),
        message("d", "me", t + 10 * minute),
        message("e", "ali", t + 11 * minute)
      ],
      { timeZone: "UTC" }
    )
    assert.deepStrictEqual(ids(days), [["2026-12-14", [["a", "b"], ["c"], ["d"], ["e"]]]])
  })

  it("starts a day, and a group, at each new day", () => {
    const night = Date.UTC(2026, 11, 13, 23, 58)
    const days = groupMessages([message("a", "ali", night), message("b", "ali", night + 3 * minute)], {
      timeZone: "UTC"
    })
    assert.deepStrictEqual(ids(days), [
      ["2026-12-13", [["a"]]],
      ["2026-12-14", [["b"]]]
    ])
  })
})
