# Premium motion refresh

Updated all routes with responsive editorial layouts and a consistent brand palette.
- Existing 18 catalogue entries and original media remain unchanged. Product photos attempt the original-size URL first and fall back to the existing thumbnail if unavailable. No generated images are represented as real product photos.
- Collection cards use local optional WebP lifestyle artwork (copy the previously supplied assets ZIP into the project); until present they use existing original-site category imagery.
- Blog is a landing page linking to the existing official blog. No articles invented. No fake forms or ordering features.
- Scroll animations are progressive enhancements and respect reduced-motion preferences. No new runtime dependencies.
- Run `npm ci`, `npm run build`, and `npm run dev` with Node 22.12+. Build workflow checks the branch, but browser verification remains required.
