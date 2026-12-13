// Every stylesheet may use what is Baseline widely available. Anything newer is
// listed here with the reason it is safe at the support floor
// (README.md, Browser support). Do not add an entry without one.
// Every value of the property.
const any = ["/^.+$/"]

export default {
  plugins: ["stylelint-plugin-use-baseline"],
  rules: {
    "plugin/use-baseline": [
      true,
      {
        available: "widely",
        ignoreAtRules: [
          // At the floor (Firefox 128).
          "property",
          // Below Chrome 117 / Firefox 129 / Safari 17.5 there is no entrance animation.
          "starting-style"
        ],
        ignoreProperties: {
          // Only engines with forced colors read it; Safari has none.
          "forced-color-adjust": any,
          // Safari 16+ has it; without it, scrolling chains to the page.
          "overscroll-behavior": any,
          "overscroll-behavior-x": any,
          "overscroll-behavior-y": any,
          // Paired with -webkit-user-select for Safari (test/Compat.test.ts).
          "user-select": any,
          // Without them the native scrollbar shows.
          "scrollbar-width": any,
          "scrollbar-color": any,
          // Cosmetic: a textarea resize handle.
          resize: any,
          // Without it a textarea scrolls instead of growing.
          "field-sizing": any
        }
      }
    ]
  }
}
