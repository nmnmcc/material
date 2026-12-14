// Generated once from catalog.ts; each case mounts one demo page.
import type { Html } from "effect/ui/html"
import type { DemoId } from "./catalog.ts"
import { ButtonsDemo } from "./Buttons.ts"
import { IconButtonsDemo } from "./IconButtons.ts"
import { FabDemo } from "./Fab.ts"
import { FabMenuDemo } from "./FabMenu.ts"
import { ButtonGroupsDemo } from "./ButtonGroups.ts"
import { SegmentedButtonsDemo } from "./SegmentedButtons.ts"
import { SplitButtonsDemo } from "./SplitButtons.ts"
import { BadgesDemo } from "./Badges.ts"
import { CardsDemo } from "./Cards.ts"
import { DividersDemo } from "./Dividers.ts"
import { ListsDemo } from "./Lists.ts"
import { CheckboxDemo } from "./Checkbox.ts"
import { RadioDemo } from "./Radio.ts"
import { SwitchDemo } from "./Switch.ts"
import { ChipsDemo } from "./Chips.ts"
import { TextFieldsDemo } from "./TextFields.ts"
import { ScrollFieldsDemo } from "./ScrollFields.ts"
import { SearchDemo } from "./Search.ts"
import { SlidersDemo } from "./Sliders.ts"
import { ProgressDemo } from "./Progress.ts"
import { LoadingIndicatorDemo } from "./LoadingIndicator.ts"
import { ShapesDemo } from "./Shapes.ts"
import { MenusDemo } from "./Menus.ts"
import { TooltipsDemo } from "./Tooltips.ts"
import { SnackbarDemo } from "./Snackbar.ts"
import { DialogsDemo } from "./Dialogs.ts"
import { SheetsDemo } from "./Sheets.ts"
import { NavigationBarDemo } from "./NavigationBar.ts"
import { NavigationRailDemo } from "./NavigationRail.ts"
import { NavigationDrawerDemo } from "./NavigationDrawer.ts"
import { TabsDemo } from "./Tabs.ts"
import { AppBarsDemo } from "./AppBars.ts"
import { ToolbarsDemo } from "./Toolbars.ts"
import { CarouselDemo } from "./Carousel.ts"
import { DatePickersDemo } from "./DatePickers.ts"
import { TimePickersDemo } from "./TimePickers.ts"
import { ThemeDemo } from "./Theme.ts"
import { AdaptiveDemo } from "./Adaptive.ts"
import { ChartsDemo } from "./Charts.ts"
import { DataTablesDemo } from "./DataTables.ts"
import { ChatDemo } from "./Chat.ts"
import { TreeViewsDemo } from "./TreeViews.ts"

export const renderDemo = <M>(h: Html.H<M>, id: DemoId) => {
  switch (id) {
    case "buttons":
      return ButtonsDemo(h, { key: id })
    case "icon-buttons":
      return IconButtonsDemo(h, { key: id })
    case "fab":
      return FabDemo(h, { key: id })
    case "fab-menu":
      return FabMenuDemo(h, { key: id })
    case "button-groups":
      return ButtonGroupsDemo(h, { key: id })
    case "segmented-buttons":
      return SegmentedButtonsDemo(h, { key: id })
    case "split-buttons":
      return SplitButtonsDemo(h, { key: id })
    case "badges":
      return BadgesDemo(h, { key: id })
    case "cards":
      return CardsDemo(h, { key: id })
    case "dividers":
      return DividersDemo(h, { key: id })
    case "lists":
      return ListsDemo(h, { key: id })
    case "checkbox":
      return CheckboxDemo(h, { key: id })
    case "radio":
      return RadioDemo(h, { key: id })
    case "switch":
      return SwitchDemo(h, { key: id })
    case "chips":
      return ChipsDemo(h, { key: id })
    case "text-fields":
      return TextFieldsDemo(h, { key: id })
    case "scroll-fields":
      return ScrollFieldsDemo(h, { key: id })
    case "search":
      return SearchDemo(h, { key: id })
    case "sliders":
      return SlidersDemo(h, { key: id })
    case "progress":
      return ProgressDemo(h, { key: id })
    case "loading-indicator":
      return LoadingIndicatorDemo(h, { key: id })
    case "shapes":
      return ShapesDemo(h, { key: id })
    case "menus":
      return MenusDemo(h, { key: id })
    case "tooltips":
      return TooltipsDemo(h, { key: id })
    case "snackbar":
      return SnackbarDemo(h, { key: id })
    case "dialogs":
      return DialogsDemo(h, { key: id })
    case "sheets":
      return SheetsDemo(h, { key: id })
    case "navigation-bar":
      return NavigationBarDemo(h, { key: id })
    case "navigation-rail":
      return NavigationRailDemo(h, { key: id })
    case "navigation-drawer":
      return NavigationDrawerDemo(h, { key: id })
    case "tabs":
      return TabsDemo(h, { key: id })
    case "app-bars":
      return AppBarsDemo(h, { key: id })
    case "toolbars":
      return ToolbarsDemo(h, { key: id })
    case "carousel":
      return CarouselDemo(h, { key: id })
    case "date-pickers":
      return DatePickersDemo(h, { key: id })
    case "time-pickers":
      return TimePickersDemo(h, { key: id })
    case "theme":
      return ThemeDemo(h, { key: id })
    case "adaptive":
      return AdaptiveDemo(h, { key: id })
    case "charts":
      return ChartsDemo(h, { key: id })
    case "data-tables":
      return DataTablesDemo(h, { key: id })
    case "chat":
      return ChatDemo(h, { key: id })
    case "tree-views":
      return TreeViewsDemo(h, { key: id })
  }
}
