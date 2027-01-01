# APP_SPEC.md — DBF Viewer

## Final Help version information

- Share one version between the desktop footer and About this app. Keep the local-processing wording and the data and export behavior unchanged.

## 1. Product identity

- **Name:** DBF Viewer
- **Version:** v1.0.5
- **Purpose:** Open local DBF files in the browser and inspect their field structure and records without installing database software or uploading the file.
- **Primary users:** People receiving dBASE/FoxPro-style DBF files from legacy business systems, GIS exports, or archived datasets.
- **Release artifacts:** `dbf-viewer.html` (copy of `dist/index.html`) and `dist/index.self-extract.html`

## 2. Problem and outcome

DBF files are still encountered in legacy business systems and GIS workflows, but many users only need to inspect the contents quickly. DBF Viewer provides a local, read-only inspection workflow that works directly from one HTML file.

A successful session is:

1. Select or drop one or more `.dbf` files, optionally with matching `.dbt` or `.fpt` memo files.
2. Inspect file information, DBF fields, and a paged record preview.
3. Change text encoding if decoded text looks wrong.
4. Inspect individual cells and memo content.
5. Save or copy the current preview page as UTF-8 CSV.

## 3. Core user flow

1. Open the HTML locally or through GitHub Pages.
2. Drop `.dbf`, `.dbt`, and/or `.fpt` files into the file area or use the file picker.
3. Matching memo files are associated by basename.
4. The selected DBF opens in a tab and displays file information, field definitions, and records.
5. Use page controls and per-page row count to inspect records without decoding the full table into JavaScript objects.
6. Click a cell to inspect the full value. Previous record / Next record keeps the same field and follows the visible, sorted rows on the current page. Memo fields load from an attached DBT/FPT file on demand.
7. Edit the CSV output filename and download or copy the current page.

## 4. Functional requirements

- Accept `.dbf` files and optional `.dbt` / `.fpt` companion memo files.
- Allow multiple DBF files in one session and switch between them.
- Register supported DBF files as separate tabs before parsing, so one broken file does not stop the remaining files from opening.
- Keep status, errors, overview, fields, and data scoped to each file tab; switching tabs must never show stale state from another file.
- Allow additional DBF / DBT / FPT drag and drop while files are already open.
- Associate memo files with a DBF when basenames match case-insensitively.
- Parse common dBASE III/IV/FoxPro-compatible headers and 32-byte field descriptors.
- Show file version label, last update date, record count, field count, record length, header length, language-driver byte, and attached memo filename when available.
- Display field name, DBF type, readable type label, length, and decimal count.
- Read only the requested record page from the local `File` using `slice()`; do not expand the whole DBF into record objects.
- Support page sizes 50, 100, 250, 500, and 1,000 rows.
- Support direct page-number jump.
- Show the deletion marker for each record and allow deleted rows on the current page to be hidden or shown.
- Support the common DBF value types C/V, N/F, D, L, I, B, Y, T/@, M, and expose unknown/binary values safely.
- Provide automatic encoding selection from common DBF language-driver IDs and a manual override including Shift_JIS / Windows-31J, UTF-8, Windows-1252, Windows-1250, Windows-1251, GBK, Big5, EUC-KR, and Windows-874.
- Retain the original bytes of each field name up to the first NUL or the 11-byte descriptor limit. Apply the same automatic or manual encoding to field names and text values in Fields, Data, Columns, Cell Inspector and CSV.
- Keep the encoding selector in file information rather than the initial empty state.
- Memo cells show a compact reference in the table. Clicking the cell reads the corresponding memo block on demand from DBT or FPT.
- Use the DBF version captured for each inspection or export. dBASE III DBT uses 512-byte blocks and a double SUB terminator. dBASE IV DBT (0x8B and 0xCB) uses the little-endian block size at bytes 20–21 (zero means 512). Validate the `FF FF 08 00` signature and read the declared little-endian length minus the eight-byte header, even across blocks. Keep FoxPro FPT handling independent.
- Cell Inspector Previous record / Next record follows the current page’s visible, sorted row order and deleted-row policy in the same field. Metadata retains original DBF record numbers; a separate status describes the visible position. First/last directions are disabled, never wrap, and never read another DBF page.
- Each inspector request owns its memo success/error, value-copy text and feedback. Memo file/kind/effective encoding are captured before reading. Rapid navigation, close (button/Escape/backdrop), reopen, page/encoding changes, source replacement, tab switching and tab closure invalidate obsolete work without modifying page or CSV request generations.
- Copy value is unavailable while a memo is loading. A current memo error stays visible and copyable; superseded clipboard completion cannot notify the newer inspector or start a legacy fallback copy. A native clipboard write already handed to the browser cannot be recalled.
- CSV export/copy uses the currently visible preview page and current deleted-row visibility. Memo values are resolved for the exported page when a companion memo file is attached.
- Require at least one visible field. Explain an empty selection in Columns and preserve the applied selection until a valid choice is confirmed. Disable CSV copy/download and reject direct exports if no fields are visible or the requested page is loading or failed. A successfully loaded page with fields and zero visible records exports its header only.
- Every page request owns its success, error and cleanup. Older requests, closed tabs and old source/encoding contexts cannot mutate the current page or ready state.
- CSV snapshots the visible fields, sorted/filtered rows, deleted flags, cell values, memo file/kind, encoding and edited filename before asynchronous work. Switching pages or tabs preserves that captured export; closing its source or requesting a newer export from the same file cancels delivery that has not yet been handed to the browser; already requested native clipboard writes cannot be recalled. Old completion/error notifications never replace current-page feedback.
- Output filename is user-editable before CSV download. `.csv` is appended automatically.
- Japanese and English are available without reload.
- Help describes actual supported behavior, privacy, memo limitations, and read-only scope.

## 5. Data and privacy

- Selected files remain local to the browser.
- The app performs no runtime network request.
- There is no server storage, login, analytics, telemetry, tracking, or cloud synchronization.
- DBF and memo files are not persisted by the application across reloads.
- Only language preference may be stored in localStorage.
- Downloads occur only after a user action.

## 6. Non-goals

- Editing DBF records or fields.
- Creating or overwriting DBF/DBT/FPT files.
- SQL execution.
- Index-file (`.ndx`, `.mdx`, `.cdx`) support.
- Perfect support for every historical DBF dialect or proprietary field encoding.
- Automatic repair of corrupt DBF files.

## 7. UX and accessibility

- Use the latest htmlapps-template visual system and brand color `#16624F`.
- Initial state clearly asks the user to choose or drop files.
- Errors explain whether the file is too small, header values are invalid, the DBF appears truncated, or a memo companion is missing.
- Desktop shows file information, fields, and data sections together.
- On smartphones, use the template-style fixed bottom navigation for Overview / Fields / Data after a DBF is loaded; only the selected page is shown to avoid a long stacked screen.
- No horizontal page scroll at 320px width. The data table itself may scroll horizontally inside its own container.
- At 620 CSS pixels or less, use a compact selector with a separate close button named for the selected file. After closing, focus the remaining file selector or the initial file picker if none remain. Keep separate desktop file and close buttons.
- Localize the accessible names of the file manager, file selector, page number input and bottom navigation at startup and on every language change.
- Long filenames wrap safely.
- Dialogs fit inside the viewport and respect safe areas.
- Keyboard focus is visible; help and cell dialogs close with Escape and backdrop click.
- Status messages use `aria-live`.

## 8. Performance expectations

- Header parsing reads only enough bytes to cover the DBF header.
- Record paging reads only the requested byte range from the source DBF.
- Memo content is loaded on demand and for explicit CSV export only.
- A large DBF should be inspectable without creating one JavaScript object per file record.
- Parsing work for a changed/replaced source uses generation tokens so stale page results are discarded.

## 9. Browser target

Current stable desktop and mobile versions of Chromium, Firefox, and Safari. Direct `file://` opening is required.

## 10. Error and recovery behavior

- Reject files smaller than a valid DBF header.
- Reject implausible header or record lengths.
- If declared record count exceeds the bytes available in the file, show a truncation warning and limit paging to physically available records.
- Unknown DBF version bytes may still be opened when the header structure is parseable; label the version as unknown.
- If the selected encoding is unsupported by the browser, explain that and keep the previous working encoding.
- If a memo header is invalid, a length exceeds the file or the 16 MiB read limit, or a memo cannot be resolved, keep the DBF usable. Show the error in Cell Inspector and preserve the memo reference in the table and CSV. If an attached memo could not be read, mention the fallback in the current export’s completion message.
- Unsupported field types are displayed as a compact binary/hex representation rather than failing the whole row.

## 11. Acceptance criteria

- Empty state, multi-file load, tab switching, DBF header display, fields, paging, cell inspector, encoding change, memo attachment, deleted-row toggle, CSV copy/download, Japanese/English, invalid-file error, and mobile navigation are implemented.
- `src/index.template.html` contains no runtime external URLs and CSP includes `connect-src 'none'`.
- `build-standalone.ps1` remains template-compatible and generates readable and self-extract variants on Windows.
- Repository retains the template verification scripts and reusable components.
- README and in-app help describe the same feature scope.
- Test a CP932 `氏名` field containing `山田太郎` with automatic and manual Shift_JIS. Verify text and headers after switching encodings. Check dBASE III, dBASE IV and FoxPro memos in the inspector and CSV, including malformed dBASE IV data.
- Verify closing one of several files and the final file at phone widths, Japanese and English accessible names, and recovery from deselecting all columns.

## In-app help

The upper-right help button opens a bilingual “使い方と注意事項” / “How to use & notes” dialog covering:

- selecting DBF and optional memo files,
- page navigation, same-field inspector record navigation and memo loading,
- encoding override,
- current-page CSV export,
- complete local processing,
- read-only behavior and unsupported DBF dialects/index files.

## Header consistency

- Use EN in Japanese UI and JA in English UI, with localized target-language accessible names and titles.
- Preserve 完全ローカル処理 / Fully local processing and localized Help labels/titles.
- Show the current version from `app.config.json` as `vMAJOR.MINOR.PATCH` in the desktop footer. Keep it available in Help at every width.

## Dialog and keyboard layout acceptance

- Help, Columns, and Cell Inspector have a bounded viewport height, a retained header, and a shrinking scrollable body. Narrow bottom sheets and safe-area padding remain intact.
- Modal background scrolling is locked. Close, Escape, backdrop dismissal, reopening, and focus restoration remain available.
- Sorting keeps focus on the replacement button for the same field without altering row comparison, memo ownership, or CSV readiness.
- The shield/check icon remains before the localized local-processing badge label.

## Offline application information

- Keep the app title, language switch and Help in the header. Use the desktop footer for the version, the app license and the configured GitHub link. At 820 CSS pixels or less hide the informational footer, preserving controls and operational notices.
- Finish Help with a collapsed **アプリ情報 / About this app** section. Show the same release version, a UTC build timestamp and the original license. Keep the source address readable offline. A repository link opens only at the user's request.
- Copy only the public app name, version, build time, variant and source revision when available. If clipboard access fails, offer the same text for manual copying. Never read the clipboard or include file paths or user input in this operation.
- Test both languages with a keyboard, a narrow viewport and a clean offline browser. Verify the last line of the license is reachable, Escape closes Help and keyboard focus returns to the trigger.
- Keep `src/app-info.json` aligned with `LICENSE`, the repository configuration and the actual distributed components. The builder reads these files locally through `scripts/expand-app-info.ps1`. Review the original attribution, license, notice, applicable source and distribution terms before changing a component or its recorded digest. Bundled text hashes use UTF-8 without BOM, trimmed and with LF line endings.

## v1.0.3 — Interaction requirements

Tab reaches the visible file picker once per action. Status messages stay clear of controls and allow clicks and taps through the message text. The encoding selector has a localized accessible name.

## v1.0.4 — Interaction requirements

Use Tab to reach the file name and its close button separately. Focus stays in the file list when you switch files or close one of several files.
