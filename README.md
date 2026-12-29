# LXRowGleaner

**0.1.1**  In the offline page, press **Alt + /** to find a button or field. Enter moves focus without activating it. Esc returns to your work. Keyboard focus is easier to see and the page respects reduced motion.


**Merge tables across Markdown notes** · 0.1.1

[**Download LXRowGleaner.html**](https://github.com/xytlx/LXRowGleaner/releases/latest/download/LXRowGleaner.html) · [All downloads](https://github.com/xytlx/LXRowGleaner/releases/latest) · [Chinese guide](README.zh-CN.md)

![English workspace with the built-in example](docs/preview.png)

1. Save **LXRowGleaner.html** and double-click it in a modern desktop browser. No server, installation or account is required. The fictional nursery example includes a reordered table and one incomplete row. Click the issue to find the missing value.
2. Select **Open notes** and choose several UTF-8 notes, or drop them onto the window. Your first accepted file replaces the sample. Further imports append. In the menu above the preview choose a set of matching headers. Check the tables to include. Click a row or an issue to inspect the source line.
3. Use **Export CSV**. Find the file in browser downloads. It contains every valid row from checked tables in the active group, including rows hidden by search or pagination. Review file names and contents before sharing.

**Corrections.** Edit the original in your editor, remove its old copy from the sidebar and reopen it. Undo restores the last workspace change. Reloading clears the workspace. The app never writes to the notes or sends their contents anywhere. Only the explicit language choice is saved in browser storage when available. A fresh or invalid setting defaults to English. Storage for local files may depend on the browser profile and file location.

### What counts as a table

Use a pipe on each line, including a line of hyphens below the header. Outer pipes are optional for multi-column tables. For a one-column table, use both outer pipes. Leave a blank line between tables to avoid ambiguity. See [a small example](tests/fixture.md).

- Top-level tables only. Indented code and ordinary backtick or tilde fences are skipped. Escaped pipes become literal pipes. Matched backtick runs keep pipes inside a cell and retain the code markers. Other Markdown stays text.
- Header names are trimmed and matched exactly, including case. Order can vary. The first checked table determines output order. No automatic translation, type conversion, deduplication or filling of missing values.
- Blank or duplicate headers (including case variants) and incompatible separators disable the table. Wrong-width data rows are skipped and listed by line. Empty cells between delimiters are accepted. The issues list shows the first 100 problems across all notes. A non-pipe line ends a table. Unrecognized Markdown may be ignored. Check counts and source before relying on results.
- This is a static extractor for common pipe tables. Nested lists, quotes, embedded HTML, multiline cells, alternate dialects and live queries are outside its scope.
- Accepts .md, .markdown, .mdown and .txt. Up to 100 files, 2 MiB each, 10 MiB combined, 500 tables in the workspace. Per file, 250 tables, 50,000 lines, 65,536 UTF-16 units per line, 128 columns, 150,000 candidate cells. Split large inputs first.

### CSV details

UTF-8 with BOM, comma separators, quoted fields, CRLF. The first two headings follow the current interface language and receive a suffix if they conflict with input names. Source lines start at 1. Repeated filenames receive a numeric suffix. No directory paths are added.

A leading apostrophe is added to possible formula fields, including negative numbers, header cells and filenames. This deliberately changes the exported text. Import as text to preserve identifiers and check untrusted files before using them in a spreadsheet. Applications may reinterpret values after saving. See [OWASP CSV guidance](https://owasp.org/www-community/attacks/CSV_Injection).

## Files

- **LXRowGleaner.html** — standalone app
- **LXRowGleaner-Source.zip** — source, tests and license
- **SHA256SUMS.txt** — file checksums

[Tests and desktop coverage](docs/testing.md) · [Rights](RIGHTS.md) · [MIT](LICENSE)
