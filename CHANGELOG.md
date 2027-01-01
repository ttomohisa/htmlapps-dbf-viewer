# Changelog

## v1.0.5 - 2027-01-01

- Decode field names with the same automatic or manual encoding as record text, including Shift_JIS names in CSV headers.
- Read the declared body of dBASE IV DBT memos across blocks. Keep references in CSV and notify the user if attached memo data is damaged.
- Let phone users close the selected file and continue from the file list or the initial picker. Localize file, page and navigation labels in Japanese and English.
- Explain why at least one column must remain selected and prevent CSV copy or download with no visible fields.

## v1.0.4 - 2026-12-27

- Use Tab to reach the file name and its close button separately. Focus stays in the file list when you switch files or close one of several files.

## v1.0.3 - 2026-12-26

- Tab reaches the visible file picker once per action. Status messages stay clear of controls and allow clicks and taps through the message text. The encoding selector has a localized accessible name.

## Unreleased

- Place the version and app license in the desktop footer. Make version details, source and the license available offline in Help on phones and desktops.
- Add a version-only copy action with a manual fallback when clipboard access is denied.

- Move only the lower informational footer version to the end of Help. Preserve the existing 620px phone hiding for that version, the header version, and the footer name and local-processing wording. No parser, data, export, dependency, or version changes.

## v1.0.2 - 2026-10-10

- Keep Help, Columns, and Cell Inspector bodies within short windows with a fixed header and no outer scrollport; lock background scrolling while open.
- Restore focus to the same column-header button after keyboard sorting without changing sort or data semantics.
- Preserve and regression-test the shared shield/check icon before the local-processing label.

## v1.0.1 - 2026-10-06

- Standardize EN / JA header targets with localized accessible names and titles. Preserve the existing local-processing badge and Help localization.
- Synchronize canonical metadata and standalone header versions at v1.0.1.
- Add source, readable, root-download, and decompressed self-extract header regressions without changing data processing or responsive visibility.

- Add Previous record / Next record to Cell Inspector, preserving the same field and current visible-page order without extra page reads.
- Prevent obsolete memo successes/errors from overwriting a newer inspector value or copy text; capture memo sources and encoding per inspector request.
- Disable value copying during memo loads, invalidate closed/source-changed inspectors, and suppress stale clipboard fallback/feedback.
- Keep keyboard-activated dialog buttons from being mistaken for backdrop clicks.
- Exercise inspector lifecycle/navigation with synthetic DBT/FPT fixtures across all release variants.

- Keep CSV actions unavailable until the requested page is ready, and reject stale page data.
- Prevent older successful/failed reads from clearing a newer loading state or replacing its rows/errors.
- Capture CSV rows, visible fields, memo source, encoding and edited filename before asynchronous work; cancel closed/superseded exports and suppress stale notifications.
- Add deterministic page/export regressions for source and all generated distributions.

## v1.0.0 - 2026-09-04

- First stable release.
- Finalize the shared Data Viewer-series UI and per-file tab state handling.
- Verify multi-file loading, invalid-file isolation, paging, Cell Inspector, CSV export, Japanese/English UI, and mobile layout.
- Finalize the Browser Kitty `#16624F` labeled-file + magnifier SVG icon and favicon.
- Refresh release documentation and Japanese/English screenshots.
- Re-render the active file status when switching languages so the status banner matches the selected UI language.

## v0.1.4
- redesign the Viewer icon as a labeled file with a magnifying glass
- use Browser Kitty primary color `#16624F` for the app icon and favicon
- keep the header icon and `assets/favicon.svg` visually consistent

## v0.1.3
- update the app icon and favicon to make the file type easier to recognize
- add a viewer-style magnifier motif while keeping the Browser Kitty look

## 0.1.2

- Register all dropped DBF files before parsing so one broken file cannot stop the rest of a batch.
- Keep parse/read errors scoped to the affected file tab and clear stale content on error tabs.
- Allow files to be dropped anywhere in the app after a file is already open.
- Show the active valid file's ready status consistently with the other Viewer apps.

## 0.1.1

- Prevented failed DBF additions from leaving an error banner on another open tab
- Scoped page-read errors and truncated-file warnings to the active DBF tab

## 0.1.0 - 2026-09-03

- Initial DBF Viewer implementation based on htmlapps-template v1.2.2.
- Added local DBF parsing, paged record preview, field inspection, encoding override, DBT/FPT memo association, cell inspector, deleted-record visibility, and current-page CSV export.
- Added responsive desktop/mobile UI and Japanese/English help.
