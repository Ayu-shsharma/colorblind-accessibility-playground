# ColorBlind — Accessibility Playground

A frontend-only React tool for exploring accessible color combinations.

## Features
- WCAG contrast ratio calculation using relative luminance.
- AA, large-text AA, and AAA pass/fail indicators.
- Editable foreground/background hex values and native color pickers.
- Preset palettes, swap, random palette, and copyable color report.
- Live article/UI preview.
- Protanopia, deuteranopia, tritanopia, and monochrome visual approximations.
- Responsive layout, keyboard-visible focus, semantic controls, labels, and reduced-motion support.

## Run locally

```bash
npm install
npm run dev
```

## Build for deployment

```bash
npm run build
npm run preview
```

## Deploy to Vercel
1. Create a GitHub repository and push this project.
2. In Vercel, choose **Add New → Project** and import the repository.
3. Vercel should detect Vite automatically. Keep the build command as `npm run build` and output directory as `dist`.
4. Deploy and share the generated URL.

## Notes
- No backend, database, or external API is used.
- Google Fonts is an optional remote font enhancement; the page has local fallback fonts.
- Color vision simulations are approximations for design awareness, not clinical representations or diagnostic tools.
- WCAG contrast checks cover text contrast thresholds; they do not certify a whole page as WCAG-conformant.
