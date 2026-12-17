# Sihle Kalolo — Portfolio

Personal portfolio for **Sihle Kalolo**, an emerging Analytics Engineer and data storyteller, featuring the NYC311 analytics project and learning journey.

## Stack & Deployment

- Static HTML5, CSS (with custom properties in `styles/tokens.css`), and vanilla ES modules (`scripts/main.js`).
- Zero runtime dependencies and zero build steps required — ready for static hosting on Vercel (`vercel.json`).

## Project Structure

- `index.html` — Semantic page structure, hero, and four sections (`The Story`, `Impact`, `Arsenal`, `Connect`).
- `styles/tokens.css` — Centralized color palette, typography, spacing, and motion tokens.
- `styles/main.css` — Responsive layout, navigation states, schematic styling, and reduced-motion rules.
- `scripts/main.js` — Scrollspy (`aria-current="location"`), URL hash navigation, accessible mobile menu, and progressive reveal.
- `vercel.json` — Clean URL settings for Vercel.

## Customizing Content & Placeholders

- **Design tokens:** Edit `styles/tokens.css` to adjust colors, fonts, or spacing.
- **Editable placeholders:** Search `index.html` for `[Placeholder:` to replace personal background details, tool specifics, case study links, and contact channels.

## Local Preview

Serve the repository root with any static HTTP server, for example:

```powershell
python -m http.server 8000
```

Then open `http://localhost:8000` in your browser.
