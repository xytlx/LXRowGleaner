# Verification for 0.1.0

The app itself has no install or compilation step. For development checks, use Node.js (tested with 24.22.3). Run these commands from the source root.

```text
node tests/core.cjs
node tests/browser.cjs
node tests/desktop.cjs
```

The last two commands require a separately installed Playwright package resolvable by Node (tested with 1.62.1) plus Microsoft Edge and Google Chrome. A temporary development environment is sufficient. No test dependency is distributed. To test a detached copy, pass the HTML path as the first argument to each script. The browser scripts accept an optional existing screenshot directory as the second argument. Run tests only against trusted local source.

| System | Browser | Evidence |
| --- | --- | --- |
| Windows 11 Pro, build 22631 | Edge 159.0.4402.78 | Both offline Playwright suites passed using the installed browser channel |
| Windows 11 Pro, build 22631 | Chrome 158.0.8127.108 | Both offline Playwright suites passed using the installed browser channel |
| macOS | Desktop browsers | Untested |

## Coverage

- **Core** — 13 Node tests use the actual inline parser and serializer. Cases include BOM, CRLF, escaped pipes, equal-length code markers, multiple fences, anonymous or duplicate columns, damaged delimiters, width mismatches, empty and adjacent tables, schema collisions, UTF-8 decoding, limits, quoting, metadata and formula prefixes.
- **Browser** — Launch via a local file URL with offline contexts. Verify an English first run under a Chinese browser locale, saved preference on reload, invalid and inaccessible storage, English/简体中文 state preservation, keyboard focus, Escape, Enter, Space, guide, error recovery, filtering and undo. Import 10 generated notes with 20 tables. Compare all 20 records from the downloaded CSV, including swapped columns and source coordinates. Verify a filtered 19-table export, source navigation, schema switch, safe text display, Chinese headings and a failed import.
- **Desktop** — Check two tabs, duplicated filenames, a 210-row preview, paging, removal and undo, a synthetic file drop, oversize and partial rejection. Open the real [fixture](../tests/fixture.md) via the browser file chooser. Compare the CSV and confirm the input bytes are unchanged. Linen and Wool must appear on source lines 5 and 13.
- **Layout** — Desktop windows from 720 × 470 to 1920 × 1080, including 1280 × 720 and 1440 × 940. Check overflow and source alignment in both languages. A 125% CSS zoom check supplements smaller desktop viewports. It does not exercise operating system scaling or browser menu zoom.
- **Boundaries** — Headless desktop browser checks are automated walkthroughs. They do not establish screen-reader conformance, native file association, independent user feedback or spreadsheet application behavior. No live notes or network service are required.

## 中文复验

在源码根目录运行上面三条命令。后两项需另备 Playwright、Edge 和 Chrome，程序本身无需安装依赖。浏览器测试以离线方式打开本地 HTML，覆盖英中切换、键盘、批量换列、异常定位、分页、撤销和实际下载。也可手动打开 [样本](../tests/fixture.md)，检查结果只有两行，来源行号为 5 和 13，代码块里的内容不应出现。Windows 11 已测，macOS 未测。
