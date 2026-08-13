# CSV ASCII Table Viewer

VS Code extension that shows an open `.csv` or `.tsv` file as a classic ASCII box table in the **same tab**, without changing the file on disk.

## Scope (v1)

- Whole open file
- Delimiters: comma (`,`) and tab (`\t`) only
- Read-only ASCII table view (custom editor)
- Switch back to source with **View Source**

## Package

```bash
npm run package
```

That produces a small `.vsix` (compiled `out/` JS only). Install it via Command Palette `(Ctrl+Shift+P)` **Extensions: Install from VSIX…**, then reload the window.


- Editor title **`...`** menu → **View as ASCII Table** (table icon, if shown)
- Command Palette `(Ctrl+Shift+P)` → `CSV Viewer: View as ASCII Table`
- Command Palette `(Ctrl+Shift+P)` → `CSV Viewer: View Source` to return to the raw CSV

The ASCII view replaces the current tab. The file on disk is unchanged.