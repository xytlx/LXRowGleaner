# LXRowGleaner

**Merge tables across Markdown notes** · **多篇笔记表格汇总** · 0.1.0

## English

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

## 简体中文

1. 下载 **LXRowGleaner.html**，双击用桌面浏览器打开，无需安装、服务器或账号。首次打开为英文，右上角可切换简体中文。内置的虚构苗圃示例含换列的表和一行缺项，点击问题即可定位。
2. 选择「打开笔记」并多选 UTF-8 文件，或直接拖入。首个成功读取的文件替换示例，后续导入追加。用表格上方的菜单切换表头分组，勾选要汇总的表格，点击任一行或问题查看原文。
3. 点击「导出 CSV」，在浏览器下载记录中找到文件。导出当前分组内所有已勾选表格的有效行，搜索和翻页仅影响预览。分享前请核对文件名和内容。

**纠错与隐私**　用编辑器修正原文件，在侧栏移除旧副本再重新打开。可撤销上一次工作区更改。刷新后笔记清空，程序不改写原件、不上传内容。浏览器允许时仅保存手动选择的语言。无效设置回退到英文，存储受限时只在当次页面有效。

**表格范围**　仅识别顶层竖线表格，每行需有竖线，表头下方使用短横线分隔行，单列表请保留两侧竖线。建议表间留空行。[查看样本](tests/fixture.md)。跳过缩进代码和常规围栏代码块，保留行内代码标记，处理转义竖线与行内代码中的竖线。其余标记作为纯文本。嵌套结构、HTML 表格、多行单元格、其他方言和实时查询不在支持范围内。

**合并规则**　表头去除两端空白后须完全相同，区分大小写，输出列序跟随第一张已勾选表格。空表头、重名表头（含大小写变体）或分隔行列数不匹配时整表停用。数据行列数不符时跳过该行，允许显式空单元格。问题列表最多显示前 100 项。无竖线的行结束表格，未识别的结构可能被忽略，请核对行数和原文。

**限制**　支持 .md、.markdown、.mdown、.txt。最多 100 份，每份 2 MiB，总计 10 MiB，工作区最多 500 张表。每个文件最多 250 张表、5 万行、每行 65,536 个 UTF-16 单元、128 列和 15 万个候选单元格。

**导出**　UTF-8 带 BOM，逗号分隔，双引号包围字段，CRLF 换行。前两列为来源文件及从 1 开始的行号，列名随界面语言变化。重名文件或与来源列同名的表头会通过数字后缀区分。不会附加目录。为降低公式误执行风险，疑似公式的字段（含负数、表头和文件名）前会增加英文单引号。建议按文本导入，打开不可信文件前仍须检查，表格软件再次保存时可能重新解释内容。

## Files · 发行文件

- **LXRowGleaner.html** — standalone app · 独立程序
- **LXRowGleaner-Source.zip** — source, tests and license · 源码、测试与许可
- **SHA256SUMS.txt** — file checksums · 校验清单

[Tests and desktop coverage · 测试范围](docs/testing.md) · [Rights · 权利说明](RIGHTS.md) · [MIT](LICENSE)
