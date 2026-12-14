// Date pickers: helpers, ARIA, keys and events.
import { assert, describe, it } from "@effect/vitest"
import { DateTime, Effect } from "effect"
import { HtmlCommand } from "effect/ui/html"
import { HtmlLocator, HtmlScene } from "effect/ui/html/testing"
import { Calendar, DateField, DatePicker as KitDatePicker, Dialog, RangeCalendar } from "effect/ui/kit"
import { Locator } from "effect/ui/testing"
import {
  CenterSelected,
  DatePicker,
  DatePickerDialog,
  DatePickerDialogEvents,
  DatePickerEvents,
  DateRangePicker,
  DateRangePickerEvents,
  DockedDatePicker,
  DockedDatePickerEvents,
  formatHeadline,
  formatRangeHeadline,
  isSelectable,
  moveIndex,
  parseTypedDate,
  yearRange
} from "../src/components/DatePicker/DatePicker.ts"
import { NotchWidth } from "../src/internal/textFieldFrame.ts"
import { keys as officialKeys, locales as officialWords } from "../src/components/DatePicker/internal/strings.ts"
import { words as libraryWords } from "../src/components/DatePicker/internal/words.ts"
import { acknowledgeRipples } from "../src/Testing.ts"

const isNotch = (node: Locator.Node) => node.attrs?.["class"]?.split(" ").includes("md-text-field__notch") === true

/** The `index`th outlined field's notch, which measures its label (a running mount). */
const notchAt = (index: number): Locator.Locator =>
  Locator.make(`notch #${index}`, (root) => {
    const notch = Locator.elements(root).filter(isNotch)[index]
    return notch === undefined ? [] : [notch]
  })

/** Acknowledges every ripple, and every date field's notch, as running. */
const ripples = <
  S extends Parameters<typeof acknowledgeRipples>[0] & { all: (l: Locator.Locator) => ReadonlyArray<unknown> }
>(
  s: S
) => {
  let scene = acknowledgeRipples(s, s.all(Locator.className("md-ripple")).length)
  for (let i = 0; i < s.all(Locator.className("md-text-field__notch")).length; i++) {
    scene = scene.expectMount(notchAt(i), NotchWidth())
  }
  return scene
}

const day = (month: number, date: number, year = 2025) => DateTime.makeUnsafe({ year, month, day: date })
const today = day(8, 17)
const headline = Locator.className("md-date-picker__headline")
const ok = HtmlLocator.role("button", { name: "OK" })
const cancel = HtmlLocator.role("button", { name: "Cancel" })

/** The end-date word of a locale, as the range headline shows it. */
const ends = (locale: string) => formatRangeHeadline(null, null, locale).split(" – ")[1]

const read = (text: string, locale = "en-US") => {
  const date = parseTypedDate(text, locale)
  return date === null ? null : DateTime.formatIsoDateUtc(date)
}

describe("DatePicker helpers", () => {
  it("formats the headlines in UTC", () => {
    assert.strictEqual(formatHeadline(day(8, 17), "en-US"), "Sun, Aug 17")
    assert.strictEqual(formatRangeHeadline(day(8, 17), day(8, 23), "en-US"), "Aug 17 – Aug 23")
    assert.strictEqual(formatRangeHeadline(day(8, 17), null, "en-US"), "Aug 17 – End date")
  })

  it("tells selectable days from min, max and unavailable ones", () => {
    const options = { min: day(8, 4), max: day(8, 28), unavailable: [day(8, 9)] }
    assert.isTrue(isSelectable(day(8, 4), options))
    assert.isFalse(isSelectable(day(8, 3), options))
    assert.isFalse(isSelectable(day(8, 29), options))
    assert.isFalse(isSelectable(day(8, 9), options))
    assert.deepStrictEqual(yearRange(undefined, undefined), { first: 1900, last: 2100 })
    assert.deepStrictEqual(yearRange(day(1, 1, 2020), day(1, 1, 2030)), { first: 2020, last: 2030 })
  })

  it("reads typed dates with spaces, dashes, slashes, dots or bare digits", () => {
    for (const text of ["08 17 2025", "8-17-2025", "8/17/2025", "8.17.2025", "08172025"]) {
      assert.strictEqual(read(text), "2025-08-17", text)
    }
    assert.strictEqual(read("17 8 2025", "de-DE"), "2025-08-17")
    for (const text of ["", "8/17/25", "2/30/2025", "817205", "August 17"]) assert.isNull(read(text), text)
  })

  it("reads typed dates with the date suffixes of Chinese, Japanese and Korean", () => {
    assert.strictEqual(read("2025年8月17日", "zh-CN"), "2025-08-17")
    assert.strictEqual(read("2025/08/17", "zh-TW"), "2025-08-17")
    assert.strictEqual(read("2025年8月17日", "ja-JP"), "2025-08-17")
    assert.strictEqual(read("2025년 8월 17일", "ko-KR"), "2025-08-17")
  })

  it("formats the headlines in the locale, with its built-in words", () => {
    assert.strictEqual(formatHeadline(day(8, 17), "zh-CN"), "8月17日周日")
    assert.strictEqual(formatRangeHeadline(day(8, 17), null, "zh-CN"), "8月17日 – 结束日期")
    assert.strictEqual(formatRangeHeadline(null, null, "de-DE"), "Startdatum – Enddatum")
    assert.strictEqual(formatRangeHeadline(null, null, "ja-JP"), "開始日 – 終了日")
  })

  it("takes each locale's nearest translation", () => {
    // Script decides Chinese; region picks among the traditional ones.
    assert.strictEqual(ends("zh-SG"), "结束日期")
    assert.strictEqual(ends("zh-Hant"), "結束日期")
    assert.strictEqual(ends("sr-ME"), "Datum završetka")
    assert.strictEqual(ends("sr"), "Датум завршетка")
    // Portuguese outside Brazil reads as Portugal's.
    assert.strictEqual(ends("pt"), "Data de término")
    assert.strictEqual(ends("pt-AO"), "Data de fim")
    // Legacy and macro-language tags.
    assert.strictEqual(ends("iw"), "תאריך סיום")
    assert.strictEqual(ends("no"), "Sluttdato")
    assert.strictEqual(ends("tl"), "Petsa ng pagtatapos")
    // English variants and languages without a translation stay English.
    assert.strictEqual(ends("en-GB"), "End date")
    assert.strictEqual(ends("haw"), "End date")
  })

  it("has every word for every translated locale", () => {
    for (const [tag, row] of Object.entries(officialWords)) {
      assert.strictEqual(row.length, officialKeys.length, tag)
      assert.isFalse(row.includes(null), tag)
      assert.isDefined(libraryWords[tag], tag)
    }
    assert.deepStrictEqual(Object.keys(libraryWords).toSorted(), Object.keys(officialWords).toSorted())
  })

  it("moves through the year grid and the lists", () => {
    assert.strictEqual(moveIndex("ArrowDown", 4, 201, 3), 7)
    assert.strictEqual(moveIndex("ArrowLeft", 0, 201, 3), 0)
    assert.strictEqual(moveIndex("End", 4, 201, 3), 5)
    assert.strictEqual(moveIndex("Home", 4, 201, 3), 3)
    assert.strictEqual(moveIndex("ArrowLeft", 4, 12, 1), undefined)
    assert.strictEqual(moveIndex("End", 4, 12, 1), 11)
    assert.strictEqual(moveIndex("Tab", 4, 12, 1), undefined)
  })
})

describe("DatePicker", () => {
  it.effect("shows the selected date as the headline over the calendar", () =>
    Effect.gen(function* () {
      const s = yield* HtmlScene.make(DatePicker, { value: day(8, 21), today, locale: "en-US" })
      ripples(s)
        .expect(Locator.text("Select date"))
        .toExist()
        .expect(headline)
        .toHaveText("Thu, Aug 21")
        .expect(HtmlLocator.role("grid"))
        .toExist()
        .expect(HtmlLocator.role("button", { name: "Previous month" }))
        .toExist()
        .expect(HtmlLocator.role("button", { name: "Next month" }))
        .toExist()
        .expect(HtmlLocator.role("button", { name: "Switch to text input mode" }))
        .toExist()
        .expect(HtmlLocator.role("button", { name: "Clear" }))
        .toBeAbsent()
    })
  )

  it.effect("drafts the picked day and confirms it on OK", () =>
    Effect.gen(function* () {
      const s = yield* HtmlScene.make(DatePicker, { value: null, today, locale: "en-US", clearable: true })
      ripples(s)
        .expect(headline)
        .toHaveText("Selected date")
        .childEmit(Calendar, { _tag: "Picked", date: day(8, 25) })
        .expect(headline)
        .toHaveText("Mon, Aug 25")
        .click(ok)
        .emitted(DatePickerEvents.Confirmed({ date: day(8, 25) }))
        .click(HtmlLocator.role("button", { name: "Clear" }))
        .emitted(DatePickerEvents.Confirmed({ date: null }))
        .click(cancel)
        .emitted(DatePickerEvents.Cancelled())
    })
  )

  it.effect("the menu button opens the year grid, which keeps the month", () =>
    Effect.gen(function* () {
      const s = yield* HtmlScene.make(DatePicker, { value: day(8, 21), today, locale: "en-US" })
      const menu = Locator.className("md-date-picker__menu-button")
      ripples(s).expect(menu).toHaveAttribute("aria-expanded", "false").click(menu).expectMount(CenterSelected())
      ripples(s)
        .expect(menu)
        .toHaveAttribute("aria-expanded", "true")
        .expect(HtmlLocator.role("grid", { name: "Year" }))
        .toExist()
        .expect(Locator.className("md-date-picker__year"))
        .toHaveCount(201)
        .expect(HtmlLocator.role("button", { name: "2025" }))
        .toHaveAttributes({
          "data-selected": "",
          "aria-current": "date",
          tabindex: "0"
        })
        .expect(HtmlLocator.role("button", { name: "Previous month" }))
        .toBeAbsent()
        .keydown(HtmlLocator.role("button", { name: "2025" }), "ArrowDown")
        .resolve(HtmlCommand.Focus, { found: true })
        .expect(HtmlLocator.role("button", { name: "2028" }))
        .toHaveAttribute("tabindex", "0")
        .click(HtmlLocator.role("button", { name: "2030" }))
        .resolve(HtmlCommand.Focus, { found: true })
      ripples(s)
        .expect(menu)
        .toHaveAttribute("aria-expanded", "false")
        .expect(Locator.className("md-date-picker__year"))
        .toHaveCount(0)
        .childEmit(Calendar, { _tag: "Picked", date: day(8, 1, 2030) })
        .click(ok)
        .emitted(DatePickerEvents.Confirmed({ date: day(8, 1, 2030) }))
    })
  )

  it.effect("offers only the years between min and max", () =>
    Effect.gen(function* () {
      const s = yield* HtmlScene.make(DatePicker, {
        value: day(8, 21),
        today,
        min: day(3, 1, 2024),
        max: day(5, 31, 2026),
        locale: "en-US"
      })
      ripples(s).click(Locator.className("md-date-picker__menu-button")).expectMount(CenterSelected())
      ripples(s)
        .expect(Locator.className("md-date-picker__year"))
        .toHaveCount(3)
        .click(HtmlLocator.role("button", { name: "2026" }))
        .resolve(HtmlCommand.Focus, { found: true })
      // August is past max: the month is clamped to May 2026.
      ripples(s).click(Locator.className("md-date-picker__menu-button")).expectMount(CenterSelected())
      ripples(s)
        .expect(HtmlLocator.role("button", { name: "2026" }))
        .toHaveAttribute("data-selected", "")
    })
  )

  it.effect("Enter on a day confirms it", () =>
    Effect.gen(function* () {
      const s = yield* HtmlScene.make(DatePicker, { value: day(8, 21), today, locale: "en-US" })
      ripples(s)
        .keydown(HtmlLocator.role("button", { name: /August 22/ }), "Enter")
        .emitted(DatePickerEvents.Confirmed({ date: day(8, 22) }))
    })
  )

  it.effect("input mode takes a typed date and flags one out of range", () =>
    Effect.gen(function* () {
      const s = yield* HtmlScene.make(DatePicker, {
        value: null,
        today,
        min: day(8, 1),
        max: day(8, 31),
        locale: "en-US"
      })
      ripples(s)
        .click(HtmlLocator.role("button", { name: "Switch to text input mode" }))
        .resolve(HtmlCommand.Focus, { found: true })
      ripples(s)
        .expect(headline)
        .toHaveText("Enter date")
        .expect(HtmlLocator.role("grid"))
        .toBeAbsent()
        .expect(Locator.className("md-date-picker__field"))
        .toExist()
        .childEmit(DateField, "date", { _tag: "Committed", date: day(9, 3) })
        .expect(Locator.text("Date not allowed: Sep 3, 2025"))
        .toExist()
        .expect(ok)
        .toBeDisabled()
        .childEmit(DateField, "date", { _tag: "Committed", date: day(8, 3) })
        .expect(headline)
        .toHaveText("Sun, Aug 3")
        .expect(ok)
        .toBeDisabled(false)
        .click(ok)
        .emitted(DatePickerEvents.Confirmed({ date: day(8, 3) }))
        .click(HtmlLocator.role("button", { name: "Switch to calendar input mode" }))
        .resolve(HtmlCommand.Focus, { found: true })
      ripples(s).expect(HtmlLocator.role("grid")).toExist()
    })
  )

  it.effect("starts over when the value changes", () =>
    Effect.gen(function* () {
      const s = yield* HtmlScene.make(DatePicker, { value: day(8, 21), today, locale: "en-US" })
      ripples(s)
        .childEmit(Calendar, { _tag: "Picked", date: day(8, 25) })
        .props((props) => ({ ...props, value: day(9, 2) }))
      ripples(s).expect(headline).toHaveText("Tue, Sep 2")
    })
  )
})

describe("DateRangePicker", () => {
  it.effect("drafts the range, shows it as the headline and saves it", () =>
    Effect.gen(function* () {
      const s = yield* HtmlScene.make(DateRangePicker, { value: null, today, locale: "en-US", months: 2 })
      const rangeHeadline = Locator.className("md-date-range-picker__headline")
      ripples(s)
        .expect(Locator.text("Select dates"))
        .toExist()
        .expect(rangeHeadline)
        .toHaveText("Start date – End date")
        .expect(Locator.className("md-date-range-picker__month"))
        .toHaveCount(2)
        .childEmit(RangeCalendar, { _tag: "Picked", start: day(8, 17), end: day(8, 23) })
        .expect(rangeHeadline)
        .toHaveText("Aug 17 – Aug 23")
        .click(HtmlLocator.role("button", { name: "Save" }))
        .emitted(DateRangePickerEvents.Confirmed({ range: { start: day(8, 17), end: day(8, 23) } }))
        .click(HtmlLocator.role("button", { name: "Close" }))
        .emitted(DateRangePickerEvents.Cancelled())
    })
  )

  it.effect("input mode takes a start and an end in order", () =>
    Effect.gen(function* () {
      const s = yield* HtmlScene.make(DateRangePicker, {
        value: { start: day(8, 17), end: day(8, 23) },
        today,
        locale: "en-US",
        initialMode: "input"
      })
      ripples(s)
        .expect(headline)
        .toHaveText("Aug 17 – 23")
        .expect(Locator.className("md-date-picker__field"))
        .toHaveCount(2)
        .childEmit(DateField, "end", { _tag: "Committed", date: day(8, 10) })
        .expect(ok)
        .toBeDisabled()
        .childEmit(DateField, "end", { _tag: "Committed", date: day(9, 2) })
        .expect(ok)
        .toBeDisabled(false)
        .click(ok)
        .emitted(DateRangePickerEvents.Confirmed({ range: { start: day(8, 17), end: day(9, 2) } }))
    })
  )
})

describe("DockedDatePicker", () => {
  it.effect("drafts a day in the open calendar and picks it on OK", () =>
    Effect.gen(function* () {
      const s = yield* HtmlScene.make(DockedDatePicker, {
        value: day(8, 21),
        today,
        locale: "en-US",
        label: "Departure"
      })
      ripples(s)
        .expect(Locator.text("Departure"))
        .toExist()
        .childEmit(KitDatePicker, { _tag: "RequestedOpen", reason: "trigger-press" })
      ripples(s)
        .expect(Locator.className("md-docked-date-picker__selection"))
        .toHaveAttribute("data-view", "day")
        .expect(HtmlLocator.role("button", { name: "Month: August" }))
        .toExist()
        .expect(HtmlLocator.role("button", { name: "Year: 2025" }))
        .toExist()
        .childEmit(KitDatePicker, { _tag: "Picked", date: day(8, 25) })
        .childEmit(KitDatePicker, { _tag: "RequestedClose", reason: "day-press" })
        .expect(ok)
        .toExist()
        .click(ok)
        .emitted(DockedDatePickerEvents.Picked({ date: day(8, 25) }))
    })
  )

  it.effect("a date typed while closed is picked at once; dismissing drops the draft", () =>
    Effect.gen(function* () {
      const s = yield* HtmlScene.make(DockedDatePicker, { value: null, today, locale: "en-US" })
      ripples(s)
        .childEmit(KitDatePicker, { _tag: "Picked", date: day(12, 24) })
        .emitted(DockedDatePickerEvents.Picked({ date: day(12, 24) }))
        .childEmit(KitDatePicker, { _tag: "RequestedOpen", reason: "trigger-press" })
      ripples(s)
        .childEmit(KitDatePicker, { _tag: "Picked", date: day(8, 2) })
        .childEmit(KitDatePicker, { _tag: "RequestedClose", reason: "escape-key" })
        .childEmit(KitDatePicker, { _tag: "RequestedOpen", reason: "trigger-press" })
      // The draft starts again from the value, which the caller left empty.
      ripples(s)
        .click(ok)
        .emitted(DockedDatePickerEvents.Picked({ date: null }))
    })
  )

  it.effect("the month and year menus open lists and keep their places", () =>
    Effect.gen(function* () {
      const s = yield* HtmlScene.make(DockedDatePicker, { value: day(8, 21), today, locale: "en-US" })
      ripples(s).childEmit(KitDatePicker, { _tag: "RequestedOpen", reason: "trigger-press" })
      ripples(s)
        .click(HtmlLocator.role("button", { name: "Month: August" }))
        .expectMount(CenterSelected())
      ripples(s)
        .expect(HtmlLocator.role("listbox", { name: "Month" }))
        .toExist()
        .expect(HtmlLocator.role("option"))
        .toHaveCount(12)
        .expect(HtmlLocator.role("option", { name: "August" }))
        .toHaveAttributes({ "aria-selected": "true", tabindex: "0" })
        .expect(HtmlLocator.role("button", { name: "Year: 2025" }))
        .toBeDisabled()
        .expect(Locator.className("md-date-picker__slot"))
        .toHaveCount(4)
        .keydown(HtmlLocator.role("option", { name: "August" }), "ArrowDown")
        .resolve(HtmlCommand.Focus, { found: true })
        .keydown(HtmlLocator.role("option", { name: "September" }), "Enter")
        .resolve(HtmlCommand.Focus, { found: true })
      ripples(s)
        .expect(HtmlLocator.role("listbox"))
        .toBeAbsent()
        .expect(HtmlLocator.role("button", { name: "Month: September" }))
        .toExist()
      ripples(s)
        .click(HtmlLocator.role("button", { name: "Next year" }))
        .expect(HtmlLocator.role("button", { name: "Year: 2026" }))
        .toExist()
      ripples(s)
        .click(HtmlLocator.role("button", { name: "Year: 2026" }))
        .expectMount(CenterSelected())
      ripples(s).expect(HtmlLocator.role("option")).toHaveCount(201)
      ripples(s)
        .click(HtmlLocator.role("option", { name: "2031" }))
        .resolve(HtmlCommand.Focus, { found: true })
      ripples(s)
        .expect(HtmlLocator.role("button", { name: "Year: 2031" }))
        .toExist()
    })
  )
})

describe("DatePicker localization", () => {
  const dayLabels = Locator.className("md-date-picker__day-label")

  it.effect("speaks simplified Chinese for zh-CN, with bare day and year numbers", () =>
    Effect.gen(function* () {
      const s = yield* HtmlScene.make(DatePicker, { value: day(8, 21), today, locale: "zh-CN" })
      ripples(s)
        .expect(Locator.className("md-date-picker"))
        .toHaveAttribute("lang", "zh-CN")
        .expect(Locator.text("选择日期", { exact: true }))
        .toExist()
        .expect(headline)
        .toHaveText("8月21日周四")
        .expect(Locator.className("md-date-picker__menu-label"))
        .toHaveText("2025年8月")
        .expect(HtmlLocator.role("button", { name: "上个月" }))
        .toExist()
        .expect(HtmlLocator.role("button", { name: "切换到文字输入模式" }))
        .toExist()
        .expect(HtmlLocator.role("button", { name: "确定" }))
        .toExist()
        .expect(HtmlLocator.role("button", { name: "取消" }))
        .toExist()
        .expect(Locator.and(dayLabels, Locator.text("21", { exact: true })))
        .toHaveCount(1)
        .expect(Locator.and(dayLabels, Locator.text("日")))
        .toBeAbsent()
        .click(Locator.className("md-date-picker__menu-button"))
        .expectMount(CenterSelected())
      ripples(s)
        .expect(Locator.and(Locator.className("md-date-picker__year-label"), Locator.text("2025", { exact: true })))
        .toHaveCount(1)
    })
  )

  it.effect("speaks traditional Chinese for zh-TW and zh-HK", () =>
    Effect.gen(function* () {
      for (const locale of ["zh-TW", "zh-HK", "zh-Hant"]) {
        const s = yield* HtmlScene.make(DatePicker, { value: day(8, 21), today, locale, clearable: true })
        ripples(s)
          .expect(Locator.text("選取日期", { exact: true }))
          .toExist()
          .expect(HtmlLocator.role("button", { name: "確定" }))
          .toExist()
          .expect(HtmlLocator.role("button", { name: "清除" }))
          .toExist()
      }
    })
  )

  it.effect("labels override the built-in words one by one", () =>
    Effect.gen(function* () {
      const s = yield* HtmlScene.make(DatePicker, {
        value: day(8, 21),
        today,
        locale: "zh-CN",
        labels: { confirm: "好" }
      })
      ripples(s)
        .expect(HtmlLocator.role("button", { name: "好" }))
        .toExist()
        .expect(HtmlLocator.role("button", { name: "取消" }))
        .toExist()
    })
  )

  it.effect("the range picker and the docked picker speak it too", () =>
    Effect.gen(function* () {
      const range = yield* HtmlScene.make(DateRangePicker, { value: null, today, locale: "zh-CN", months: 1 })
      ripples(range)
        .expect(Locator.className("md-date-range-picker__headline"))
        .toHaveText("开始日期 – 结束日期")
        .expect(HtmlLocator.role("button", { name: "保存" }))
        .toExist()
        .expect(Locator.and(dayLabels, Locator.text("17", { exact: true })))
        .toHaveCount(1)
      const docked = yield* HtmlScene.make(DockedDatePicker, { value: day(8, 21), today, locale: "zh-CN" })
      ripples(docked)
        .expect(Locator.className("md-docked-date-picker"))
        .toHaveAttribute("lang", "zh-CN")
        .expect(HtmlLocator.role("button", { name: "打开日历" }))
        .toExist()
        .childEmit(KitDatePicker, { _tag: "RequestedOpen", reason: "trigger-press" })
      ripples(docked)
        .expect(HtmlLocator.role("button", { name: "月: 八月" }))
        .toExist()
        .expect(HtmlLocator.role("button", { name: "年: 2025" }))
        .toExist()
        .expect(HtmlLocator.role("button", { name: "下一年" }))
        .toExist()
    })
  )

  it.effect("speaks German, with CLDR's names for the year and month lists", () =>
    Effect.gen(function* () {
      const s = yield* HtmlScene.make(DockedDatePicker, { value: day(8, 21), today, locale: "de-DE" })
      ripples(s)
        .expect(HtmlLocator.role("button", { name: "Kalender öffnen" }))
        .toExist()
        .childEmit(KitDatePicker, { _tag: "RequestedOpen", reason: "trigger-press" })
      ripples(s)
        .expect(HtmlLocator.role("button", { name: "Monat: August" }))
        .toExist()
        .expect(HtmlLocator.role("button", { name: "Vorheriges Jahr" }))
        .toExist()
        .expect(HtmlLocator.role("button", { name: "Abbrechen" }))
        .toExist()
    })
  )

  it.effect("writes Arabic-Indic digits where the locale does, and its error with the date typed", () =>
    Effect.gen(function* () {
      const s = yield* HtmlScene.make(DatePicker, {
        value: day(8, 21),
        today,
        locale: "ar-EG",
        max: day(8, 31),
        initialMode: "input"
      })
      ripples(s)
        .expect(Locator.className("md-date-picker"))
        .toHaveAttribute("lang", "ar-EG")
        .expect(HtmlLocator.role("button", { name: "حسنًا" }))
        .toExist()
        .childEmit(DateField, "date", { _tag: "Committed", date: day(9, 3) })
        .expect(Locator.text("التاريخ غير مسموح به: ٣ سبتمبر ٢٠٢٥"))
        .toExist()
        .click(HtmlLocator.role("button", { name: 'التبديل إلى وضع "الإدخال في التقويم"' }))
        .resolve(HtmlCommand.Focus, { found: true })
      ripples(s)
        .expect(Locator.and(dayLabels, Locator.text("٢١", { exact: true })))
        .toHaveCount(1)
    })
  )
})

const dayNamed = (name: RegExp) => HtmlLocator.role("button", { name })

describe("DatePicker initial focus", () => {
  it.effect("marks the selected day, else today, else the first that can be picked", () =>
    Effect.gen(function* () {
      const selected = yield* HtmlScene.make(DatePicker, {
        value: day(8, 21),
        today,
        locale: "en-US",
        initialFocus: true
      })
      ripples(selected)
        .expect(dayNamed(/August 21, 2025/))
        .toHaveAttribute("autofocus", "")
        .expect(dayNamed(/August 17, 2025/))
        .toHaveAttribute("autofocus", false)
      const current = yield* HtmlScene.make(DatePicker, { value: null, today, locale: "en-US", initialFocus: true })
      ripples(current)
        .expect(dayNamed(/August 17, 2025/))
        .toHaveAttribute("autofocus", "")
      const other = yield* HtmlScene.make(DatePicker, {
        value: null,
        today,
        min: day(8, 20),
        locale: "en-US",
        initialFocus: true
      })
      ripples(other)
        .expect(dayNamed(/August 20, 2025/))
        .toHaveAttribute("autofocus", "")
    })
  )

  it.effect("a picker on its own marks nothing", () =>
    Effect.gen(function* () {
      const s = yield* HtmlScene.make(DatePicker, { value: day(8, 21), today, locale: "en-US" })
      ripples(s)
        .expect(dayNamed(/August 21, 2025/))
        .toHaveAttribute("autofocus", false)
    })
  )
})

describe("DatePickerDialog", () => {
  it.effect("draws the picker in a dialog and passes its events on", () =>
    Effect.gen(function* () {
      const s = yield* HtmlScene.make(DatePickerDialog, { open: true, value: null, today, locale: "en-US" })
      s.childEmit(DatePicker, { _tag: "Confirmed", date: day(8, 5) })
        .emitted(DatePickerDialogEvents.Confirmed({ date: day(8, 5) }))
        .childEmit(DatePicker, { _tag: "Cancelled" })
        .emitted(DatePickerDialogEvents.RequestedClose())
        .childEmit(Dialog, { _tag: "RequestedClose", reason: "escape-key" })
        .emitted(DatePickerDialogEvents.RequestedClose())
    })
  )
})
