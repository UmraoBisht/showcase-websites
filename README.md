# Showcase Websites

Independent interactive website concepts by Umrao Singh Bisht. One source repository, one Vercel project, four standalone experiences plus three already deployed applications.

## Run locally
```sh
npm ci
npm run build
npm run preview
```

Open http://localhost:5180/. Every project has its own source directory. The combined compiled site is generated in dist/; do not commit it. Original Kissan and Wedding launcher files remain available.

## Vercel
Import the repository, use Other framework preset, install command npm ci, build command npm run build and output directory dist. The checked-in vercel.json configures these defaults.

The home page is a seven-project React gallery. CanvasChain, DomainRadar and INCINERATOR link to their existing Vercel deployments; the four standalone routes are /aruvi/, /bunzo/, /kissan/ and /wedding/. All are front-end demos; no real checkout or wedding RSVP submission is implemented. Once the deployment is tested, attach projects.umraobisht.me to this Vercel project, not the portfolio project.

Source artwork and independent source code are kept in each project. Only required browser assets are published, excluding development dependencies, raw ARUVI PNG duplicates and the separate Kissan showreel video.
## Original Kissan and Wedding documentation

# Showcase websites

Two independent interactive website concepts.

- **Kissan** ΓÇö scroll-driven food product storytelling with animated typography and frame sequences. This is an unofficial design concept, not a production Kissan brand website.
- **Wedding** ΓÇö an animated demonstration invitation site.

Both use HTML, CSS and JavaScript. For local preview, serve the project directory over HTTP (e.g. `python -m http.server 8000`) and open `/Kissan/` or `/Wedding/` in your browser.
