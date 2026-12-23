# rayantakka.github.io

Personal portfolio site for **Rayan Takka**, hosted on GitHub Pages (`master` branch) as a dependency-free static HTML/CSS/JS site (`.nojekyll`).

## Structure

- `index.html` — Profile, experience, education, skills, interactive RFQ quoting intuition widget, 4-puzzle quant brainteaser deck, `⌘K` command palette, SEO metadata, and JSON-LD schema
- `cv/index.html` — Permanent `/cv` redirect (`https://rayantakka.github.io/cv`) pointing to `RayanTakkaCV.pdf` on Google Drive
- `css/style.css` — Dark-first theme with light-mode toggle, compact sticky rail, spotlight card hover, and print stylesheet
- `js/main.js` — Scroll progress, reveal animations, theme persistence, email copy, command palette + keyboard shortcuts, RFQ quoting canvas, and Monte Carlo convergence chart
- `img/` — Portrait (`rayan-takka.webp` / `rayan-takka.jpg`) and `1200×630` Open Graph share card (`og-card.png`)
- `.github/workflows/check-links.yml` — Automated JS check and weekly Google Drive CV link & public-access monitor
- `404.html`, `favicon.svg`, `robots.txt`, `sitemap.xml`

## Updating the CV

- **Recommended (no code change needed):** In Google Drive, right-click `RayanTakkaCV.pdf` → **File information → Manage versions → Upload new version** (or upload a file with the exact same name without deleting the old one first). The file ID and public link stay identical.
- **If you upload under a new file ID:** Make the new file viewable by anyone with the link and update the single URL in `cv/index.html`.
