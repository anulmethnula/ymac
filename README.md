# Y-MAC catalogue redesign

## Run
Node 22.12+; `npm ci`, then `npm run dev`. Build with `npm run build`.

- Catalogue storefront with a separate admin host.
- New editorial colour system: ivory #FAF9F6, deep navy #172B4D, charcoal #17202E, warm sand #E9C898.
- The SQLite catalogue is seeded from the supplied WooCommerce backup. The seed contains 127 published products and 119 primary photos served as responsive local WebPs.
- To regenerate the seed from a WooCommerce CSV and its matching uploads archive, install Pillow and run `python scripts/import_woocommerce_backup.py products.csv uploads.zip`. This replaces the bundled seed for new databases. An existing SQLite catalogue remains authoritative.
- Product details can be maintained directly in src/catalogue.ts. Preserve unique IDs for distinct variants.
- The original website exposes cost fields; do not migrate them. No raw HTML is rendered.

## Hosting the admin

Run `npm run build` and then `npm start` from the project root on a Node.js host. Use one server instance with a persistent writable directory for catalogue data.

- Point the public host and `admin.ymacfootwear.com` at the Node service through an HTTPS reverse proxy. Preserve the incoming `Host` header. The service listens on `127.0.0.1:8080` by default. Set `BIND_HOST` and `PORT` for your hosting environment.
- Set `ADMIN_PASSWORD` to a strong unique password in the server environment. Set `ADMIN_USER` to choose a username or use the default `admin`. Apply login rate limiting at the proxy.
- The default admin host is `admin.ymacfootwear.com`. If hosting elsewhere, also set `ADMIN_HOST` and `ADMIN_ORIGIN` to the matching hostname and HTTPS origin.
- Set `CATALOGUE_DATA_DIR` to an absolute path on a persistent volume. The server creates `catalogue.sqlite` from the existing `catalogue.json` on first start, or from `src/catalogue.ts` if there is no saved JSON. It retains the legacy JSON for recovery. Use SQLite's backup tooling or stop the server before copying the database. Back up the uploads directory as well.
- Open the admin hostname directly and sign in on the staff page. Staff can search and filter the inventory, add categories, upload product photos, and add, edit or delete products. The public host reads saved changes automatically when the storefront opens.

## Verification
Use `npm run build` to validate the storefront and verify the admin against a persistent test catalogue before hosting.
