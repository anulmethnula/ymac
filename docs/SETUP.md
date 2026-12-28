# Y-MAC — Developer & Deployment Guide

[← Return to project overview](../README.md)

## 🎨 Design system

| Colour | Palette | Role |
| :--- | :--- | :--- |
| Ivory | `#FAF9F6` | Clean editorial surfaces |
| Deep navy | `#172B4D` | Primary brand colour |
| Charcoal | `#17202E` | Text and contrast |
| Warm sand | `#E9C898` | Premium accents |

## ⚡ Getting started

**Requirements:** Node.js 22.12 or newer and npm.

```bash
git clone https://github.com/anulmethnula/ymac.git
cd ymac
npm ci
npm run dev
```

Open the local URL printed by Vite to explore the storefront.

| Command | Purpose |
| :--- | :--- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Check TypeScript and build for production |
| `npm run preview` | Preview the production frontend locally |
| `npm start` | Serve the built storefront and admin on Node.js |

## 📂 Project structure

```text
ymac/
├── public/media/       # Collection and product imagery, hero video
├── src/                # React storefront, catalogue seed and styling
├── server/             # Node.js server and inventory workspace
├── scripts/            # Catalogue import and photo optimization tools
├── docs/               # README artwork
└── .github/workflows/  # Frontend build checks
```

## 🚀 Production hosting & admin

Build the project and start the Node.js service from the repository root:

```bash
npm ci
npm run build
npm start
```

Use one server instance with a persistent writable catalogue data directory. Point the public host and `admin.ymacfootwear.com` to the Node service through an HTTPS reverse proxy, preserving the incoming `Host` header. Apply login rate limiting at the proxy.

Configure these environment variables on the server:

| Variable | Purpose / default |
| :--- | :--- |
| `ADMIN_PASSWORD` | Strong, unique staff password (required for sign-in) |
| `ADMIN_USER` | Staff username (default: `admin`) |
| `ADMIN_HOST` | Admin hostname (default: `admin.ymacfootwear.com`) |
| `ADMIN_ORIGIN` | Matching HTTPS origin |
| `CATALOGUE_DATA_DIR` | Absolute path on persistent storage |
| `BIND_HOST` | Listening address (default: `127.0.0.1`) |
| `PORT` | Listening port (default: `8080`) |

Open the admin hostname directly and sign in. Staff can maintain categories, product information and photos; the public storefront reads the published catalogue when it opens. Back up `catalogue.sqlite` and the uploads directory from the persistent volume. Use SQLite backup tooling or stop the service before copying the database. On first startup the server imports any legacy `catalogue.json` and keeps it for recovery.

> Keep credentials in the server environment and out of Git. Do not expose private cost fields in the public catalogue.

## 📦 Catalogue maintenance

To regenerate the bundled seed from a WooCommerce CSV and matching uploads archive, install Pillow and run:

```bash
python scripts/import_woocommerce_backup.py products.csv uploads.zip
```

Product details can also be maintained directly in `src/catalogue.ts`. Preserve unique IDs for distinct variants. Do not migrate original website cost fields; raw HTML is not rendered. An existing admin catalogue in persistent storage remains authoritative.

## 🧪 Verification

Run `npm run build` to validate the frontend. Before hosting, verify staff sign-in, category and product maintenance, photo uploads and public catalogue visibility against a persistent test catalogue.
