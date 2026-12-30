# Changelog

What changed for those who use the library, newest first. It starts after 0.85.0.

## Unreleased

### Changed

- Date Picker and Date Range Picker: in a field, a click on the label focuses the trigger, as for every other control. It opened the calendar.
- Label: in a field, without an `id` of yours, its id is one of its own (`sc-label-0`), no longer `<field id>-label`, which something else could have.

### Fixed

- Date Picker and Date Range Picker: in a field, a screen reader says the date picked, and the error. The trigger was named by its label alone, and wasn't described by the field's description and errors. The label needs no `for`, the trigger no `id`; yours still work.
- Label: in a field, a `for` of yours at its control no longer leaves the control without its name, and a click on the label of a select or a combobox focuses it instead of opening it.
- Label: in a field, a label with an `id` of its own, or a second label, names the control too. Selects, comboboxes, file, date, OTP, token and color inputs, range sliders, listboxes and segmented controls looked for one fixed id.
- Label: an `id` you bind with `[attr.id]` is kept. In a field, the control follows it when it changes, and goes back to the generated one when you clear it.
- Field: an `id` of yours on it is its control's alone. Written as a plain `id="…"`, it stayed on the field too.
- Date Range Input: in a field, its start no longer has the same id as the range.

## 0.86.0 (2026-12-29)

### Added

- A fifth ink colour, purple, in the PDF Viewer and the Signature Pad: `--sc-ink-5`.
- The theme to copy on the Get Started page has all the library's colours: the highlights, the ink and the PDF Viewer's page were missing.

### Changed

- The Editor and the PDF Viewer share five highlight colours, `--sc-highlight-1` to `--sc-highlight-5`: yellow, green, blue, pink and orange. They replace `--sc-editor-highlight-1…5` and `--sc-pdf-viewer-highlight-1…5`.
- The PDF Viewer and the Signature Pad share five ink colours, `--sc-ink-1` to `--sc-ink-5`: black, red, blue, green and purple. They replace `--sc-pdf-viewer-ink-1…4`.
- A search match is a highlight, in the Editor and in PDFs: the current one is orange, the others a paler yellow.

### Removed

- `--sc-editor-search-match` and `--sc-editor-search-current`: search takes the highlight colours.
- `--color-confetti-1…5` from the theme: the Confetti reads `--sc-confetti-1…5`.

### Fixed

- Signature Pad: an exported signature keeps a pen colour that comes from the theme. It was black in an SVG or a PNG, and invisible in a JPEG.
- Carousel: `options` and `plugins` are type-checked in your app. A wrong option passed without an error.
