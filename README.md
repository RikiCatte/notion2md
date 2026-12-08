# Notion to Markdown Exporter

A browser console script that scrolls through a Notion page, expands closed toggles, converts blocks into Markdown, and downloads the result as a `.md` file.

## How to Use

1. Open the target Notion page in your browser.
2. Open the **Developer Tools Console**:
   - **Chrome / Edge / Brave:** `Ctrl + Shift + J` (Windows/Linux) or `Cmd + Option + J` (macOS)
   - **Firefox:** `Ctrl + Shift + K` (Windows/Linux) or `Cmd + Option + K` (macOS)
3. Paste the script into the console and press **Enter**.
4. Wait while the script scrolls through the page and extracts blocks. A `.md` file will download automatically when finished.

> **Note on Pasting in the Console (Firefox / Chromium):**
> Some browsers block pasting code into the DevTools console to protect against self-XSS attacks.
> - **Firefox:** If pasting is blocked or you see a warning, type `allow pasting` in the console, press **Enter**, and then paste the script.
> - **Chrome / Edge:** If pasting is blocked, type `allow pasting` in the console, press **Enter**, and then paste the script again.

## Supported Elements

- Headings (`h1`, `h2`, `h3`)
- Bulleted lists, numbered lists, and to-do checkboxes
- Toggles (automatically expanded before extraction)
- Quotes and callouts
- Dividers and tables
- Inline formatting (bold, italic, strikethrough, inline code, links) and math equations (KaTeX)
- Code blocks (with language detection and fallback heuristics)
- Images (using their image URL)

## Limitations

- Runs client-side on the currently rendered DOM; very long or media-heavy pages may take a few seconds to scroll and parse.
- Complex nested layouts, databases, or embeds may render simplified Markdown.
- Signed Notion image URLs can expire over time.

## Contributing

Contributions are welcome! If you want to improve the code, fix edge cases, or expand support for additional Notion blocks or features, feel free to fork the repository and open a **Pull Request (PR)**.

## License

MIT
