# Y-MAC Footwear — Catalogue Frontend

A responsive, frontend-only React 19 / TypeScript / Vite catalogue. No account, order, payment, cart, backend or admin panel.

## Run in VS Code

1. Extract this ZIP and open the `ymac-frontend` directory in VS Code.
2. Install Node.js 22.12 or newer.
3. Run `npm install` then `npm run dev` in the terminal.
4. Open the local address printed by Vite (normally http://localhost:5173).

Production: `npm run build` generates `dist/`; `npm run preview` serves it locally. Static hosting (Vercel, Netlify, or another static host) is supported. Hash routes work without server-side rewrites. If switching to SEO-friendly path routes, configure static hosting fallbacks and prerendering.

## Files to customize

- `src/App.tsx`: all pages, layout and navigation. `Brand` is a temporary wordmark; replace it with approved Y-MAC logo.
- `src/data.ts`: 22 sample product records using public catalogue codes; category, display title, image, colour, sizes and material. Names are editorial placeholders; illustrations are not authentic product photographs. Only confirmed details were copied from public product information. Missing specifications display “Confirm with Y-MAC”. Add actual catalogue data here, and review with the company before publishing.
- `src/styles.css`: forest-green / cream / lime concept palette, responsive layout, transitions, scroll reveal and reduced-motion support. Change colours in `:root`.
- `public/media/hero.mp4`: silent 7.5-second demo animation. Replace with your actual MP4 using the same filename (prefer H.264, compressed, web optimized). Replace `hero-poster.jpg` with a still image from the new video. The hero automatically loops, and provides pause/play.
- `public/media/*.svg`: local illustrative placeholders. Replace with authentic approved product photos and adjust each record's image extension; components currently append `.svg`, so update those references or export SVG wrappers. The artwork is intentionally not presented as verified product imagery.
- `src/data.ts`: verified public contact details; confirm again before launch.

## Pages and behavior

Home, searchable catalogue, Men/Women/Kids filters, product type filters, sorting, incremental loading, product detail routes, about, manufacturing and contact. Direct email, phone and map links. No fake submission or order functionality. Footer developer credit is included as a design choice.

## Sources

Company background and manufacturing locations: https://ymacfootwear.com/about-us/
Product codes and categories: https://ymacfootwear.com/ and https://ymacfootwear.com/shop/
Verified selected product detail pages: https://ymacfootwear.com/product/2410/ , /product/1060/ , /product/9250/ , /product/2006/ , /product/2301/ and /product/2308/ . No internal costing data is included. The original catalogue has more products; this version is a representative starter catalogue, not a complete data migration.

## Testing and limits

The independent offline HTML preview (distributed separately) was tested in Chromium at 1440×900 and 390×844: homepage, autoplay MP4, navigation, product search, load more, filtering, details, empty-state reset, mobile menu and no horizontal overflow on tested pages. It uses a locally available React 16 compatibility runtime and the same transpiled page/data source; it is for inspection only. The editable project targets React 19 and Vite 7. The npm registry was unreachable in the build environment, so `npm install`, React 19 type checking and the Vite production build could not be verified. Test those on your machine before deployment. No site was deployed or existing site modified.
