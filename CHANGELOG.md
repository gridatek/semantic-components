# Changelog

What changed for those who use the library, newest first. It starts after 0.85.0.

## Unreleased

### Added

- `cellNavigation` on the Data Table's tree grid: the arrows also move from cell to cell inside a row; Enter goes to a cell's button, Escape comes back.

### Fixed

- The row in focus in a tree table shows it: its focus ring was never drawn.
- In a tree table, the arrows, Home and End in a cell's text field move its caret, not the row.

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
