/**
 * shadcn's styles for the components, one entry point each:
 * `@semantic-components/styles/nova`, `…/lyra`…. The app imports its
 * one and gives it to `provideSemanticComponents({ preset: { style } })` (nova by default); its
 * styles.css points Tailwind at that folder only, so only that style's
 * classes are scanned.
 */
export type ScStyleName =
  'nova' | 'vega' | 'maia' | 'lyra' | 'mira' | 'luma' | 'sera' | 'rhea';

export type ScAlertVariant = 'default' | 'destructive' | 'success' | 'warning';

export type ScBadgeVariant =
  'default' | 'secondary' | 'destructive' | 'outline' | 'ghost' | 'link';

export type ScButtonVariant =
  'default' | 'outline' | 'secondary' | 'ghost' | 'destructive' | 'link';

export type ScButtonSize =
  'default' | 'xs' | 'sm' | 'lg' | 'icon' | 'icon-xs' | 'icon-sm' | 'icon-lg';

export type ScControlGroupOrientation = 'horizontal' | 'vertical';

/** An Input Group addon's side of its control: before, after (logical), above, below. */
export type ScInputGroupAddonSide =
  'inline-start' | 'inline-end' | 'top' | 'bottom';

export type ScInputGroupButtonSize = 'xs' | 'sm' | 'icon-xs' | 'icon-sm';

/** A select's parts, each its classes: shadcn's on Radix. */
export interface ScSelectStyles {
  trigger: string;
  /** The chevron in the trigger. */
  icon: string;
  popup: string;
  /** Played as the popup opens (Angular's `animate.enter`). */
  popupEnter: string;
  /** Played as it closes (`animate.leave`). */
  popupLeave: string;
  /** Added to the popup when it opens below or above the trigger. */
  popupPopper: string;
  /** The list (Radix's Viewport). */
  viewport: string;
  group: string;
  groupLabel: string;
  item: string;
  /** The check on the selected item. */
  itemIndicator: string;
  separator: string;
  scrollUpButton: string;
  scrollDownButton: string;
}

/** An alert's parts, in one of shadcn's styles. */
export interface ScAlertStyles {
  alert: (props: { variant?: ScAlertVariant | null }) => string;
  title: string;
  description: string;
  /** A button at the end, in the alert's corner. */
  action: string;
}

/** An alert dialog's parts, in one of shadcn's styles. */
export interface ScAlertDialogStyles {
  /** The dialog box (`div[scAlertDialog]`). */
  content: string;
  header: string;
  footer: string;
  media: string;
  title: string;
  description: string;
}

/** A breadcrumb's parts that change from style to style. */
export interface ScBreadcrumbStyles {
  /** The list: its gaps and text. */
  list: string;
  item: string;
  ellipsis: string;
}

/** What changes in a chart from style to style: its bars' corners, and the tooltip's box (shadcn's, per style). */
export interface ScChartStyles {
  /**
   * The chart: how round its bars are, as `--sc-chart-bar-radius` — the style's own
   * corners, a step under its skeleton's (0 in the square styles).
   */
  chart: string;
  /** The tooltip: its corners, border or ring, background and shadow. */
  tooltip: string;
}

/** A card's parts that change from style to style (its action is the same in all). */
export interface ScCardStyles {
  /** The card: its text, background and `--card-spacing` (its radius, ring and shadow are `frame`). */
  card: string;
  header: string;
  title: string;
  description: string;
  /** The section between the header and the footer (shadcn's CardContent). */
  body: string;
  footer: string;
}

/** A menu's parts that change from style to style. */
export interface ScMenuStyles {
  /** The menu's popup. */
  popup: string;
  /** A submenu's popup. */
  subPopup: string;
  /** A group's label. */
  label: string;
  item: string;
  /** An item that opens a submenu. */
  subTrigger: string;
  checkboxItem: string;
  radioItem: string;
  /** The check or dot of a checkbox or radio item. */
  indicator: string;
  separator: string;
}

/** A menu bar's parts that change from style to style. */
export interface ScMenubarStyles {
  /** The bar. */
  bar: string;
  /** A bar item, opening its menu. */
  trigger: string;
  /** The menus in the bar: the menu's parts, in the menu bar's look. */
  menu: ScMenuStyles;
}

/** A pagination's parts that change from style to style. */
export interface ScPaginationStyles {
  /** The list of pages. */
  list: string;
  ellipsis: string;
  /** Over the style's button, on Previous (and First). */
  previous: string;
  /** Over the style's button, on Next (and Last). */
  next: string;
}

/** A table's parts that change from style to style. */
export interface ScTableStyles {
  /** The table: its text size. */
  table: string;
  /** A header cell (`th`). */
  headerCell: string;
  /** A cell (`td`). */
  cell: string;
  caption: string;
}

export type ScTabsListVariant = 'default' | 'line';

/** Tabs' parts that change from style to style. */
export interface ScTabsStyles {
  /** The root: the list and the panels, in a column or a row. */
  root: string;
  /** The tab list, by variant. */
  list: (props: { variant?: ScTabsListVariant | null }) => string;
  /** A tab. */
  trigger: string;
  /** A panel. */
  panel: string;
}

export type ScCodeBlockVariant = 'default' | 'destructive';
export type ScCodeBlockLineVariant =
  'default' | 'added' | 'removed' | 'highlighted';

/** A code block's parts that change from style to style. */
export interface ScCodeBlockStyles {
  /** The block, by variant. */
  root: (props: { variant?: ScCodeBlockVariant | null }) => string;
  header: string;
  title: string;
  /** The buttons: in the header, or floating over the code. */
  actions: string;
  /** The scrolling `pre`. */
  content: string;
  /** The `code` in it: the lines' grid. */
  code: string;
  /** A line, by its mark. */
  line: (props: { variant?: ScCodeBlockLineVariant | null }) => string;
  footer: string;
}

/** A dialog's parts that change from style to style. */
export interface ScDialogStyles {
  /** The panel. */
  content: string;
  /** A close straight in the panel (the ✕): its place and fill, as `[&>[data-slot=dialog-close]]:…` classes. */
  close: string;
  header: string;
  /** The content between header and footer: it scrolls past half the screen, edge to edge (the panel's padding). */
  body: string;
  footer: string;
  title: string;
  description: string;
}

/** An accordion's parts that change from style to style. */
export interface ScAccordionStyles {
  root: string;
  item: string;
  trigger: string;
  /** The trigger's icon (a chevron), turned while open. */
  icon: string;
  /** The panel: it clips its content while its height animates. */
  panel: string;
  /** What the panel shows: its padding and text. */
  body: string;
}

export type ScAttachmentSize = 'default' | 'sm' | 'xs';
export type ScAttachmentOrientation = 'horizontal' | 'vertical';
export type ScAttachmentMediaVariant = 'icon' | 'image';

/** An attachment's parts that change from style to style. */
export interface ScAttachmentStyles {
  root: (props: {
    size?: ScAttachmentSize | null;
    orientation?: ScAttachmentOrientation | null;
  }) => string;
  media: (props: { variant?: ScAttachmentMediaVariant | null }) => string;
  content: string;
  title: string;
  description: string;
  actions: string;
  /** A row of attachments, scrolling. */
  group: string;
}

/** A bubble's parts that change from style to style. */
export interface ScBubbleStyles {
  /** The surface: its corners, padding, text and focus ring. */
  content: string;
  /** The row of reactions over the bubble's edge (its side and end stay the part's). */
  reactions: string;
}

/** A questionnaire's parts that change from style to style. */
export interface ScQuestionnaireStyles {
  root: string;
  progress: string;
  item: string;
  title: string;
  description: string;
  choices: string;
  /** A choice's card, its state from its input (`has-[>input:checked]`). */
  choice: string;
  /** The radio's or checkbox's box, with your check icon (`[&>svg]:`). */
  indicator: string;
  /** A chosen radio's dot. */
  indicatorDot: string;
  choiceLabel: string;
  error: string;
  actions: string;
}

/** A trace's parts that change from style to style. */
/**
 * A timeline's parts that change from style to style — ours (shadcn has no
 * timeline): its text as the style's Item, its markers and rings as its
 * badges and focus rings.
 */
export interface ScTimelineStyles {
  /** The title line's height (`--sc-timeline-line`): the markers line up with it. */
  root: string;
  /** An event: its corners and focus ring. */
  item: string;
  /** The space after an event, before the next (vertical). */
  gap: string;
  /** The marker's corners. */
  marker: string;
  /** The current marker's ring. */
  markerRing: string;
  /** The line, until an event is complete. */
  connector: string;
  title: string;
  time: string;
  description: string;
}

export interface ScTraceStyles {
  /** The rows, and any trigger or link around a line. */
  root: string;
  line: string;
  icon: string;
  /** The chevron after a collapsible line, turned while open. */
  collapsibleIcon: string;
  collapsibleTrigger: string;
  collapsiblePanelContent: string;
}

/** A marker's parts that change from style to style. */
export interface ScMarkerStyles {
  /** Its base: text size, icon size (the variants stay the part's). */
  root: string;
  icon: string;
}

/** A message's parts that change from style to style. */
export interface ScMessageStyles {
  group: string;
  root: string;
  content: string;
  header: string;
  /** At the message's end when it is yours (align end). */
  footer: string;
}

export type ScItemVariant = 'default' | 'outline' | 'muted';
export type ScItemSize = 'default' | 'sm' | 'xs';
export type ScItemMediaVariant = 'default' | 'icon' | 'image';

/** An item's parts that change from style to style. */
export interface ScItemStyles {
  root: (props: {
    variant?: ScItemVariant | null;
    size?: ScItemSize | null;
  }) => string;
  media: (props: { variant?: ScItemMediaVariant | null }) => string;
  body: string;
  title: string;
  description: string;
}

export type ScEmptyMediaVariant = 'default' | 'icon';

/** An empty state's parts that change from style to style. */
export interface ScEmptyStyles {
  root: string;
  header: string;
  media: (props: { variant?: ScEmptyMediaVariant | null }) => string;
  title: string;
  description: string;
  /** The actions below (shadcn's EmptyContent). */
  body: string;
}

/** A tooltip's look: its popup and its arrow (placed by `data-side`). */
export interface ScTooltipStyles {
  popup: string;
  arrow: string;
}

/** A popover's parts that change from style to style. */
export interface ScPopoverStyles {
  popup: string;
  header: string;
  title: string;
  description: string;
}

/** A sheet's parts that change from style to style. */
export interface ScSheetStyles {
  /** The panel, by `data-side`: its place, size and slide. */
  content: string;
  /** A close straight in the panel (the ✕): its place, as `[&>[data-slot=sheet-close]]:…` classes. */
  close: string;
  header: string;
  footer: string;
  title: string;
  description: string;
}

/** A drawer's parts that change from style to style. */
export interface ScDrawerStyles {
  /** The panel's look, by `data-swipe-direction`: colours, corners, borders, an inset. */
  content: string;
  /** The swipe handle's bar (`after:`), by the panel's `data-swipe-axis`. */
  handle: string;
  header: string;
  footer: string;
  title: string;
  description: string;
}

/** A preview card's look, from style to style. */
export interface ScPreviewCardStyles {
  popup: string;
}

/** A scroll area's parts that change from style to style. */
export interface ScScrollAreaStyles {
  /** The scrollbar's thumb (the Scroll Area's, drawn). The browser's scrollbars take the same corners from the style's `scrollbar-variables.css`. */
  thumb: string;
}

/** A resizable's parts that change from style to style. */
export interface ScResizableStyles {
  /** The handle's grip. */
  grip: string;
}

/** A progress bar's parts that change from style to style. */
export interface ScProgressStyles {
  /** The bar's track: its height, corners and color. */
  track: string;
  label: string;
  /** The value as text. */
  value: string;
  /** The circle's arc: its ends, square where the style's corners are. */
  arc: string;
}

/** A label's look, from style to style. */
export interface ScLabelStyles {
  /** A label alone: its text. */
  label: string;
  /** What it adds in a field: as a choice card around one, its border, corners, padding and ring. */
  field: string;
}

/** A field's parts that change from style to style: their spacing and text. */
export interface ScFieldStyles {
  /** A fieldset. */
  set: string;
  legend: string;
  group: string;
  /** A field (its orientation's layout is the part's). */
  field: string;
  /** Its title and description beside a control (shadcn's FieldContent). */
  contentWrapper: string;
  title: string;
  description: string;
  separator: string;
  /** Its errors. */
  error: string;
}

/** A radio group's parts that change from style to style. */
export interface ScRadioGroupStyles {
  /** The group, stacked. */
  group: string;
  /** A radio (a native input, appearance-none). */
  item: string;
  /** Its dot when checked (its ::before). */
  dot: string;
}

/** A checkbox's parts that change from style to style. */
export interface ScCheckboxStyles {
  /** The native checkbox drawing itself (appearance-none). */
  item: string;
  /** Its check or minus when checked or indeterminate (its ::before, masked). */
  mark: string;
}

/** A switch's parts that change from style to style. */
export interface ScSwitchStyles {
  /** The track: the native checkbox (appearance-none), its size from data-size. */
  track: string;
  /** The thumb: its ::before, moved when checked. */
  thumb: string;
}

/**
 * A colour picker's corners, from style to style — our own part, not
 * shadcn's: the area as the style's popover, the swatch and presets as its
 * toggles, the thumbs and the sliders' tracks as its Slider.
 */
export interface ScColorPickerStyles {
  /** The saturation and brightness area. */
  area: string;
  /** The area's thumb. */
  thumb: string;
  /** A slider (a native range): its track, and its thumb (::-webkit-slider-thumb, ::-moz-range-thumb). */
  slider: string;
  /** The swatch showing the colour: its corners, and its size — the style's icon button's, as the eyedropper beside it. */
  swatch: string;
  /** A preset. */
  option: string;
}

/** A slider's parts that change from style to style. */
export interface ScSliderStyles {
  /** The native range: its thickness (the thumb's), and the thumb's size along the track. */
  root: string;
  /** The track (::-webkit-slider-runnable-track, ::-moz-range-track), and Firefox's range. */
  track: string;
  /** The thumb (::-webkit-slider-thumb, ::-moz-range-thumb). */
  thumb: string;
}

/** A toggle's look: its variants, the same in every style. */
export type ScToggleVariant = 'default' | 'outline';
/** A toggle's size. */
export type ScToggleSize = 'default' | 'sm' | 'lg';

/** A toggle group's parts that change from style to style. */
export interface ScToggleGroupStyles {
  /** The group: its layout, gap (--gap) and corners. */
  group: string;
  /** An item's place in the group (joined when spacing is 0); its look is the toggle key's. */
  item: string;
}

/**
 * A segmented input's parts that change from style to style — ours (shadcn
 * has none): the time and date inputs, the style's input drawn round their
 * parts.
 */
export interface ScSegmentedInputStyles {
  /** The box: the style's input — focus, disabled and invalid read from the group. */
  root: string;
  /** A part (hour, minute, AM/PM): the corners of its highlight. */
  segment: string;
}

/** A waterfall's bar, from style to style — ours (shadcn has none); its rows are the table's. */
export interface ScWaterfallStyles {
  /** A span's bar: its corners, its colour. */
  bar: string;
}

/**
 * A segmented control's parts, from style to style — ours (shadcn has none):
 * as the style's tabs.
 */
export interface ScSegmentedControlStyles {
  /** The bar: as the tab list. */
  root: string;
  /** An item: as a tab (checked: `aria-checked`). */
  item: string;
  /** The indicator behind the checked item: as the selected tab's raised look. */
  indicator: string;
}

/**
 * A listbox's box, from style to style — ours (shadcn has none): as the
 * style's textarea. Its options, indicator, group labels and separators are
 * the combobox's.
 */
export interface ScListboxStyles {
  /** The box: corners, border, background, padding. */
  root: string;
}

/**
 * A file input's parts that change from style to style — ours (shadcn has
 * none): taken from the style's Empty and Item.
 */
export interface ScFileInputStyles {
  /** The dropzone: as the Empty — corners, padding, gap, text, its icon's box. */
  dropzone: string;
  /** A file: as the outline Item at size sm — corners, padding, gap, text. */
  item: string;
  /** Its thumbnail: as the Item's image media — size, corners. */
  preview: string;
  /** Its size: as the Item's description — text. */
  size: string;
}

/** A tree's row that changes from style to style — ours (shadcn has none): its menu item's size and corners. */
export interface ScTreeStyles {
  /** A row: an item's label. */
  label: string;
}

/** A scheduler's corners that change from style to style — ours (shadcn has none). */
export interface ScSchedulerStyles {
  /** A day's number (today filled): round, or square. */
  day: string;
  /** An event: a line, a bar, a block. */
  event: string;
}

/** A sortable item's moments that change from style to style — ours (shadcn has none). */
export interface ScSortableStyles {
  /** Dragged by the pointer: raised. */
  dragging: string;
  /** Lifted by the keyboard. */
  lifted: string;
  /** Just dropped, for a moment. */
  dropped: string;
}

/** A compare's parts that change from style to style — ours (shadcn has none). */
export interface ScCompareStyles {
  /** The handle's knob (its ::after): its corners. */
  knob: string;
  /** A label's corners. */
  label: string;
}

/** A media player's parts that change from style to style — ours (shadcn has none). */
export interface ScMediaPlayerStyles {
  /** The player's frame: the Card's corners, ring and shadow (`frame`). */
  frame: string;
  /** An audio player, a card: the Card's padding (size sm) and text. */
  audio: string;
  /** The controls over a video: their padding, clear of the frame's corner. */
  controls: string;
  /** The preview over the seek bar: the Tooltip's corners. */
  preview: string;
  /** A caption line: frameXs's corners. */
  cue: string;
  /** The waveform: its box's corners (frameSm's) and its bars'. */
  waveform: string;
}

/**
 * A time clock's parts that change from style to style — ours (shadcn has
 * no time clock).
 */
export interface ScTimeClockStyles {
  /** The face: its size and colour. */
  face: string;
  /** A number on the face: its text size. */
  number: string;
  /** A number on the inner ring (24 hours): its text size. */
  numberInner: string;
  /** The header's time: its size and weight. */
  time: string;
}

/**
 * A time picker's parts that change from style to style — ours (shadcn has
 * no time picker).
 */
export interface ScTimePickerStyles {
  /** A column's option (an hour, a minute, AM/PM): as the style's select item — corners, padding, text. */
  option: string;
}

/** An OTP input's parts that change from style to style. */
export interface ScOtpInputStyles {
  /** A group: one chunk of inputs, joined into one box (separate boxes in sera). */
  group: string;
  /** An input: one character (shadcn's slot; its active look on :focus). */
  input: string;
}

/** A toast's parts that change from style to style. */
export interface ScToastStyles {
  /** The toast: its border, colours, shadow and corners. */
  toast: string;
  /** The stack's corners, for its focus ring (the hotkey focuses it). */
  list: string;
}

/** A native select's parts that change from style to style. */
export interface ScNativeSelectStyles {
  /** The select: its size (`data-[size=sm]:`), corners, border, background, focus and invalid rings. */
  select: string;
  /** The chevron's place and size. */
  icon: string;
}

/** A command's parts that change from style to style. */
export interface ScCommandStyles {
  /** The command: its corners, padding and colours. */
  root: string;
  /** On the scDialog it sits in: no padding, its corners (important over the dialog's own). */
  dialog: string;
  /** Around the search box. */
  inputWrapper: string;
  /** The search box, over the style's input group: its height, background, border. */
  inputGroup: string;
  /** Your search icon, through its addon. */
  inputIcon: string;
  /** The search input. */
  input: string;
  /** The scrolling list. */
  list: string;
  /** The text when nothing matches. */
  empty: string;
  /** A group of items. */
  group: string;
  /** A group's heading. */
  groupLabel: string;
  /** An item: highlighted (data-selected), disabled (data-disabled="true"). */
  item: string;
  /** Between groups. */
  separator: string;
}

/** A combobox's parts that change from style to style. */
export interface ScComboboxStyles {
  /** The button that opens the list: its icon's size. */
  trigger: string;
  /** The trigger's chevron, through the trigger. */
  triggerIcon: string;
  /** The popup round the list. */
  popup: string;
  /** Its opening and closing, played by Angular. */
  popupEnter: string;
  popupLeave: string;
  /** The scrolling list of options. */
  list: string;
  /** An option: highlighted (data-active="true"), disabled (aria-disabled). */
  item: string;
  /** The check on a selected option. */
  itemIndicator: string;
  /** A group's heading. */
  groupLabel: string;
  /** The text when nothing matches. */
  empty: string;
  /** Between groups. */
  separator: string;
  /** The field of chips (multiple). */
  chips: string;
  /** A chip: one selected value. */
  chip: string;
  /** A chip's remove button, over the style's button. */
  chipRemove: string;
  /** The input after the chips. */
  chipsInput: string;
}

export type ScSidebarMenuButtonVariant = 'default' | 'outline';
export type ScSidebarMenuButtonSize = 'default' | 'sm' | 'lg';

/** A sidebar's parts that change from style to style. */
export interface ScSidebarStyles {
  /** Inside the sidebar: its background; floating, its corners and ring. */
  inner: string;
  /** The page beside it: a raised card with the inset variant. */
  inset: string;
  /** A search input in it, over the style's input. */
  input: string;
  header: string;
  /** The scrolling part between header and footer. */
  content: string;
  group: string;
  groupLabel: string;
  groupAction: string;
  groupContent: string;
  /** The list of a menu's items. */
  menu: string;
  /** A menu item's button or link: its variant and size. */
  menuButton: (props: {
    variant?: ScSidebarMenuButtonVariant | null;
    size?: ScSidebarMenuButtonSize | null;
  }) => string;
  /** A button at a menu item's end. */
  menuAction: string;
  /** A count at a menu item's end. */
  menuBadge: string;
  /** A loading row; its icon. */
  menuSkeleton: string;
  menuSkeletonIcon: string;
  /** A sub-menu's button or link. */
  menuSubButton: string;
}

/** A style: the components' classes in one of shadcn's styles. */
/** A navigation menu's parts that change from style to style. */
export interface ScNavigationMenuStyles {
  /** A trigger (and a top-level link): open while `aria-expanded`. */
  trigger: string;
  /** A link in a panel. */
  link: string;
  /** A panel's padding. */
  content: string;
  /** The shared box (or a panel's own): corners, background, shadow, ring. */
  popup: string;
}

/** A carousel's corners: its Previous and Next buttons', and its indicators'. */
export interface ScCarouselStyles {
  /** Previous and Next: empty where the style's button keeps its own. */
  button: string;
  /** scCarouselIndicator: its focus ring and its mark. */
  indicator: string;
}

export interface ScStyle {
  accordion: ScAccordionStyles;
  alert: ScAlertStyles;
  alertDialog: ScAlertDialogStyles;
  attachment: ScAttachmentStyles;
  bubble: ScBubbleStyles;
  /** An avatar group's "+N" (the rest of the avatar is the same in every style). */
  avatarGroupCount: string;
  /** The backdrop behind every overlay (dialogs, sheets, drawers): its shade and blur. */
  backdrop: string;
  badge: (props: { variant?: ScBadgeVariant | null }) => string;
  breadcrumb: ScBreadcrumbStyles;
  button: (props: {
    variant?: ScButtonVariant | null;
    size?: ScButtonSize | null;
  }) => string;
  /** A calendar's root: its padding, --cell-size and --cell-radius. */
  calendar: string;
  card: ScCardStyles;
  carousel: ScCarouselStyles;
  chart: ScChartStyles;
  checkbox: ScCheckboxStyles;
  codeBlock: ScCodeBlockStyles;
  colorPicker: ScColorPickerStyles;
  combobox: ScComboboxStyles;
  command: ScCommandStyles;
  /** scFrame: a box's frame — the style's card radius, ring and shadow. */
  frame: string;
  /** scFrame size="sm": a small box's frame (a row, an icon's box) — shadcn's rounded-md, square in lyra and sera; shadcn's ring-border line, no shadow. */
  frameSm: string;
  /** scFrame size="xs": a tiny box's corners only (a meter's track and fill, a swatch) — shadcn's rounded-sm, square in lyra and sera; no ring, no shadow. */
  frameXs: string;
  controlGroup: (props: {
    orientation?: ScControlGroupOrientation | null;
  }) => string;
  /** The text beside a group's buttons. */
  controlGroupText: string;
  dialog: ScDialogStyles;
  drawer: ScDrawerStyles;
  empty: ScEmptyStyles;
  field: ScFieldStyles;
  /** The Menu's parts in a context menu. */
  contextMenu: ScMenuStyles;
  /** A text field (`input[scInput]`, and the inputs that look like one). */
  input: string;
  /** The group, and what it gives its input or textarea (`[data-slot=control]`). */
  inputGroup: string;
  inputGroupAddon: (props: { side?: ScInputGroupAddonSide | null }) => string;
  /** Over the style's button, in an input group. */
  inputGroupButton: (props: { size?: ScInputGroupButtonSize | null }) => string;
  inputGroupText: string;
  item: ScItemStyles;
  /** A key. */
  kbd: string;
  /** A link in text (`a[scLink]`, its default look): its corners and focus ring. */
  link: string;
  label: ScLabelStyles;
  marker: ScMarkerStyles;
  menu: ScMenuStyles;
  menubar: ScMenubarStyles;
  message: ScMessageStyles;
  /** A message scroller's rows: the gap between them. */
  messageScrollerContent: string;
  nativeSelect: ScNativeSelectStyles;
  navigationMenu: ScNavigationMenuStyles;
  otpInput: ScOtpInputStyles;
  pagination: ScPaginationStyles;
  /** Segment fills by score, from empty to strong. */
  passwordStrength?: readonly [string, string, string, string, string];
  popover: ScPopoverStyles;
  previewCard: ScPreviewCardStyles;
  progress: ScProgressStyles;
  questionnaire: ScQuestionnaireStyles;
  radioGroup: ScRadioGroupStyles;
  resizable: ScResizableStyles;
  scrollArea: ScScrollAreaStyles;
  select: ScSelectStyles;
  segmentedInput: ScSegmentedInputStyles;
  sheet: ScSheetStyles;
  sidebar: ScSidebarStyles;
  slider: ScSliderStyles;
  switch: ScSwitchStyles;
  /** A placeholder while content loads. */
  skeleton: string;
  table: ScTableStyles;
  tabs: ScTabsStyles;
  /** A multi-line text field. */
  textarea: string;
  timeClock: ScTimeClockStyles;
  fileInput: ScFileInputStyles;
  mediaPlayer: ScMediaPlayerStyles;
  compare: ScCompareStyles;
  scheduler: ScSchedulerStyles;
  tree: ScTreeStyles;
  sortable: ScSortableStyles;
  listbox: ScListboxStyles;
  segmentedControl: ScSegmentedControlStyles;
  waterfall: ScWaterfallStyles;
  timePicker: ScTimePickerStyles;
  /** A toggle's look (shadcn's toggleVariants): a button that stays pressed. */
  timeline: ScTimelineStyles;
  toast: ScToastStyles;
  toggle: (props: {
    variant?: ScToggleVariant | null;
    size?: ScToggleSize | null;
  }) => string;
  toggleGroup: ScToggleGroupStyles;
  tooltip: ScTooltipStyles;
  trace: ScTraceStyles;
}
