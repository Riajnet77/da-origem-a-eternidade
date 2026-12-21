# Da Origem à Eternidade / From Origin to Eternity / Del Origen a la Eternidad
Static web app. No backend or paid API. Full Protestant Bible in Portuguese (ONBV and BLIVRE), English (WEB), Spanish (VBL). Complete Portuguese study catalogue; international introductory editions are explicitly labeled and do not yet reproduce every expanded Portuguese study. Editorial review remains pending.

## Local preview
`python -m http.server 8000 --directory dist`; open http://localhost:8000.

## Cloudflare Pages (free)
Create a private GitHub repository and push the source (exclude credentials, .git, and the platform-specific .openai directory if exporting). In Cloudflare Workers & Pages choose Pages and import the repository. Production branch main, framework preset None, blank build command, output directory dist, no environment variables. No database needed. The resulting pages.dev public URL should only be published after reviewing editorial content and licensing. HTTPS enables service worker and offline caching; audio depends on the browser's speech synthesis voices. The app does not collect reader search terms or reflections; local progress/bookmarks are origin-specific and do not automatically move from a previous host.

## Bible licenses
Original verse data, no automated translation or rewriting. See dist/bible-data/*-source.html and the app's About / Sobre pages; retain attribution and licensing on redistribution.
- ONBV CC BY-SA 4.0: https://ebible.org/poronbv/copr.htm
- BLIVRE CC BY 3.0 BR: https://ebible.org/porbr2018/copr.htm
- WEB public domain: https://ebible.org/details.php?id=engwebp
- VBL CC BY-SA 4.0: https://ebible.org/spavbl/copr.htm

Generated app illustrations; original sources linked within studies. Code is not being released under an open-source license by default. Bibliographic and theological independent review pending.
