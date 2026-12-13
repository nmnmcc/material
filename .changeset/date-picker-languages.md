---
"@nmnmcc/material": minor
---

Date pickers speak 81 languages.

- With `locale` set, every word of the date pickers comes in the language. 81 languages and regional variants are built in. Most words are the official translations of Compose Material 3 and Material Components for Android. The names of the year and month lists come from the browser's CLDR data. Neither source has Clear, Previous year, Next year or Open calendar, so those are the library's own translations. A locale takes its nearest translation (`zh-SG` simplified Chinese, `es-MX` Latin American Spanish, `pt-AO` European Portuguese). `labels` still overrides any word. Without `locale`, the words follow the browser's language.
- The error under a typed date now follows Compose and names the date: "Date not allowed: Sep 3, 2025". In `labels.invalidDate`, `%1$s` stands for the date.
- Days in the calendar and years in the year lists are bare numbers in the locale's digits, as in Compose: Chinese, Japanese and Korean calendars no longer show 21日 or 2025年 in every cell, and Arabic ones use Arabic-Indic digits where the locale does.
- Dates are always Gregorian, as the grid is, even for a locale whose own calendar is another, such as `th-TH` or `ar-SA`.
- Typed dates may use the date suffixes of Chinese, Japanese and Korean, such as 2025年8月21日.
- Each picker sets `lang` to its `locale`, so Han characters take the glyphs of the language and screen readers speak its words.
- In right-to-left pages, the previous and next month and year buttons point the other way.
