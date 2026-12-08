# Y-MAC catalogue redesign

## Run
Node 22.12+; `npm ci`, then `npm run dev`. Build with `npm run build`.

- Frontend only. No orders, payments, admin, cart or database.
- New editorial colour system: ivory #FAF9F6, deep navy #172B4D, charcoal #17202E, warm sand #E9C898.
- 18 verified product records and corresponding original-site photo URLs, grouped under Men, Women and Kids. Only selected safe public-facing specifications; unknown details are not invented. Product names are category labels, not invented brand/model names.
- Original photos are currently remote thumbnails; they depend on the old site. Replace or download them at full quality before switching the domain. The collection photos and factory photo are also linked to the original site. The video remains the supplied demo; replace public/media/hero.mp4 and hero-poster.jpg. Wordmark is temporary text, not an official logo.
- Full catalogue is not yet imported. To import an authorised WooCommerce Products CSV export (including Images and Categories), run `python scripts/import_catalogue.py products.csv` locally. The script downloads public images and outputs a static TypeScript catalogue, excluding prices, raw descriptions, and internal cost data. Review categories, size/color attributes, image permissions and photos before deployment.
- Product details can be maintained directly in src/catalogue.ts. Preserve unique IDs for distinct variants.
- The original website exposes cost fields; do not migrate them. No raw HTML is rendered.

## Verification
The change is prepared on a separate branch. Production build and browser checks are still required; public images were verified through the original website, but direct network downloads were blocked in the development environment.
