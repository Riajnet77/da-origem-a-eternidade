# Da Origem à Eternidade / From Origin to Eternity / Del Origen a la Eternidad
Static web app, V20.3 (editorial audit: safety, source context, guided summaries). No backend or paid API. Protestant Bible in Portuguese (ONBV and BLIVRE), English (WEB), Spanish (VBL), with 66 books and 1,189 chapters per edition. Study sections, menus and Bible reading are localized; longer Portuguese care and belief articles have shorter localized versions. Independent scholarly and theological review remains pending.

## Local preview
`python -m http.server 8000 --directory dist`; open http://localhost:8000.

## Production (Vercel) and alternative hosting
Production: https://da-origem-a-eternidade.vercel.app/ — Vercel, main branch, static output directory dist. No build command or environment variables. For an alternative Cloudflare Pages deployment, create a private GitHub repository and push the source (exclude credentials, .git, and the platform-specific .openai directory if exporting). In Cloudflare Workers & Pages choose Pages and import the repository. Production branch main, framework preset None, blank build command, output directory dist, no environment variables. No database needed. The resulting pages.dev public URL should only be published after reviewing editorial content and licensing. HTTPS enables service worker and offline caching; audio depends on the browser's speech synthesis voices. The app does not collect reader search terms or reflections; local progress/bookmarks are origin-specific and do not automatically move from a previous host.

## Bible licenses
Original verse data, no automated translation or rewriting. See dist/bible-data/*-source.html and the app's About / Sobre pages; retain attribution and licensing on redistribution.
- ONBV CC BY-SA 4.0: https://ebible.org/poronbv/copr.htm
- BLIVRE CC BY 3.0 BR: https://ebible.org/porbr2018/copr.htm
- WEB public domain: https://ebible.org/details.php?id=engwebp
- VBL CC BY-SA 4.0: https://ebible.org/spavbl/copr.htm

Generated app illustrations; original sources linked within studies. Code is not being released under an open-source license by default. Bibliographic and theological independent review pending.

## V19 technical audit
Run `node tests/audit-static.cjs` from the repository root. The audit validates Bible JSON structure, shell cache files, generated routes and local references in the three languages. It uses a minimal DOM adapter; visual and interactive validation is performed separately in a browser. The 22 blank source-file entries are explicitly labeled in the reader; source data are unchanged. The offline preparation button caches all four text editions (~18 MB), and local progress is device-specific.

## V20 public release
Public web app with no sign-in requirement or paid API. Page sharing preserves the selected language and route, without including notes or personal progress. Progressive Web App installation is browser-dependent. No analytics or external tracking added. Portuguese care/belief articles are longer than English and Spanish summaries. This is a Christian study resource, not a substitute for independent scholarly review, pastoral care, or clinical treatment.

V20.1: the home page brings Care and Convictions together in a single starting guide in all three languages, with direct links to selected topics and the common foundations. The separate complete catalogues remain accessible. No personal data is collected by the guide.

V20.2: full-text search in the four licensed Bible editions, defaulting to the reader’s language (both Portuguese editions in Portuguese). Returns exact matches, keywords, suggested verses and related terms separately labeled, plus relevant studies. The first search fetches the selected edition books in batches from the same licensed source files; partial fetch failures are explicitly reported. Search terms never leave the browser as query parameters or go to an external search provider; a volatile draft enables back navigation and is lost when the page reloads or is cleared.

### V20.3 — independent AI audit reconciliation (22 December 2026)

The external Claude report reviewed the earlier b05ecfa snapshot, not V20.2. This release corrects the confirmed contact URI and risk-expression search routing (PT/EN/ES), differentiates crisis from abuse, restores localized health/protection cautions, limits lesson archaeology to relevant context, brings guided narrative summaries into view, clarifies the cross in Portuguese, identifies all four Bible editions, and discloses the pending human editorial review. The Brazilian contact resources are explicitly labeled; other readers are directed to their local emergency services. No search phrase detector is exhaustive or a clinical assessment.

Existing later modules already examine resurrection hypotheses, historical evidence and judgment, and label empty source verses. These do not replace scholarly review. Remaining work includes deeper parity across localized care and worldview studies, incarnation, Trinity, ascension/return, historical-critical debates, denominational differences, independent review of original-language and Jewish sources, and international specialist review. AI review is not certification. Run `node tests/audit-safety.cjs` in addition to the existing static, full-text-search and PWA tests.
