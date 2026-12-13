---
title: Search
description: A search bar that opens a search view with an input, suggestions and your own results, docked or full-screen.
category: Navigation
module: Search
demo: search
order: 8
---

# Search

`Search` is a view function over the kit's `Popover` and `Autocomplete`. You
own the query and whether the view is open: the bar asks to open with
`onRequestOpen`, the view asks to close with `onRequestClose`, and typing
sends `onUpdate(query)`. Every search needs a `key` that is unique in the
view.

::Example{id="search/basic"}

## Suggestions

`suggestions` are listed under the input as you give them. `filter:
"contains"` or `"startsWith"` matches them against the query for you; with
`"none"` (the default) you filter them yourself as the query changes. Each one
has a unique `value`, a `label`, and optionally `supportingText`, an `icon`
and a `trailingIcon`.

Picking a suggestion puts its label in the query; with `onPick` you receive
its `value` instead. :Kbd[Enter] with no suggestion highlighted sends
`onSubmit(query)`. `emptyText` is shown, and announced, when nothing matches.

## Full-screen

`layout: "fullScreen"` grows the view out of the bar to fill the window, for
compact windows; `docked` (the default) opens it in place over the bar, with a
scrim. `viewStyle: "divided"` draws the baseline view, one container with a
divider under the header, instead of the Expressive `contained` one.

::Example{id="search/full-screen"}

## Bar and view content

- `leading` is the bar's icon, `"search"` by default, or an icon button such
  as a menu: `{ icon: "menu", label: "Open navigation", onPress }`.
- `actions` adds up to two icon buttons at the end of the bar, before an
  `avatar`, which is any content you draw.
- `viewActions` adds icon buttons to the view's header, after its clear
  button.
- `content` is drawn under the suggestions: results, recent items, anything
  else.
- `placeholder`, `backLabel`, `clearLabel` and `statusText` replace the
  default texts, for example to translate them.

```ts
Search(h, {
  key: "mail",
  label: "Search mail",
  query: model.query,
  open: model.open,
  actions: [{ icon: "mic", label: "Search by voice", onPress: Message.ClickedVoice() }],
  content: [ResultList(h, model.results)],
  onRequestOpen: Message.ClickedSearch(),
  onRequestClose: Message.ClosedSearch(),
  onUpdate: (query) => Message.UpdatedQuery({ query })
})
```

## Behaviour

The view opens only when you set `open`, which you may also do from elsewhere,
such as a search button in a `TopAppBar`. On opening, focus moves into the
input; on closing, it goes back to what had it. A docked view closes when
focus leaves it; a full-screen one keeps focus inside until it closes. The
query outlives the view, so reopening shows it again.

## Accessibility

- The bar is a button named by `label` and the current query; it reports
  `aria-expanded` and that it opens a dialog.
- The view is a dialog named by `label` around a `search` form; the input is
  a combobox whose suggestions are a listbox.
- A live region announces how many suggestions there are as they change.

| Keys                           | Action                                                            |
| ------------------------------ | ----------------------------------------------------------------- |
| :Kbd[Enter], :Kbd[Space]       | On the bar: open the view                                         |
| :Kbd[ArrowDown], :Kbd[ArrowUp] | On the bar: open the view. In the input: move through suggestions |
| :Kbd[Enter]                    | In the input: pick the highlighted suggestion, or submit          |
| :Kbd[Escape]                   | Close the view and return focus to the bar                        |

## Best practices

- Write a `label` that says what is searched: "Search mail", not "Search".
- Use the full-screen layout in compact windows and the docked one in larger
  windows.
- Show recent searches as suggestions while the query is empty.
- Keep `onSubmit` for a real search; for picking from a known list,
  `onPick` is enough.
