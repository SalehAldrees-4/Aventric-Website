# Aventric website

Static landing page for Aventric (no build step). Open `index.html`, or serve the folder:

    python3 -m http.server 8000

- `index.html` – content
- `styles.css` – brand tokens (navy `#19279A`, ink `#0D0D14`, white, Poppins) and layout
- `aventric.css` – service, product and responsive layouts layered over the original brand styles
- `prism.js` – animated Aventric symbol with pointer and reduced-motion support
- `site.js` – motion: intro, hero lattice, tickers, pinned scroll scenes
- `example.js` – illustrative promotion calculator and Riyadh clock. Monetary comparisons use integer halalas.
- `assets/kitchen.webp` – AI-generated kitchen scene for the homepage
- `fonts/newsreader-italic.ttf` – Newsreader Italic distributed under the SIL Open Font License in `fonts/Newsreader-OFL.txt`
- `assets/logo/` – Aventric icon (navy, white, favicon), traced from the brand logo PDFs

## Hosting

Served by GitHub Pages from the `main` branch at https://aventric.io (see `CNAME`).
