<p align="center">
  <img src="docs/ymac-readme-banner.png" alt="Y-MAC Footwear — Every step starts here" width="100%" />
</p>

<h1 align="center">Y-MAC Footwear</h1>

<p align="center">
  <strong>A modern digital catalogue and inventory workspace for a Sri Lankan footwear brand.</strong>
</p>

<p align="center">
  <a href="https://ymacfootwear.com/"><img alt="Visit Y-MAC website" src="https://img.shields.io/badge/Explore-Website-172B4D?style=for-the-badge&logo=googlechrome&logoColor=white"></a>
  <a href="https://github.com/anulmethnula/ymac"><img alt="GitHub repository" src="https://img.shields.io/badge/View-Repository-17202E?style=for-the-badge&logo=github&logoColor=white"></a>
</p>

<p align="center">
  <img alt="React 19" src="https://img.shields.io/badge/React-19-E9C898?style=flat-square&logo=react&logoColor=172B4D">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5.8-172B4D?style=flat-square&logo=typescript&logoColor=white">
  <img alt="Vite" src="https://img.shields.io/badge/Vite-7-E9C898?style=flat-square&logo=vite&logoColor=172B4D">
  <img alt="Node.js 22.12+" src="https://img.shields.io/badge/Node.js-22.12%2B-172B4D?style=flat-square&logo=nodedotjs&logoColor=white">
</p>

---

## 👟 Explore the collections

<table>
  <tr>
    <td align="center" width="33%"><img src="public/media/collections/men-editorial.webp" alt="Men's footwear collection" width="100%"><br><strong>MEN</strong><br>Everyday footwear</td>
    <td align="center" width="33%"><img src="public/media/collections/women-editorial.webp" alt="Women's footwear collection" width="100%"><br><strong>WOMEN</strong><br>Comfort and style</td>
    <td align="center" width="33%"><img src="public/media/collections/kids-editorial.webp" alt="Kids' footwear collection" width="100%"><br><strong>KIDS</strong><br>Little adventures</td>
  </tr>
</table>

## ✨ Project overview

Y-MAC's redesigned digital experience brings together a responsive footwear catalogue, editorial product photography and a separate staff inventory workspace. The public site focuses on discovery and brand storytelling rather than online checkout.

| 🛍️ Public catalogue | 🛠️ Admin workspace |
| :--- | :--- |
| Responsive design with video hero and motion | Staff sign-in on a separate hostname |
| Men's, women's and kids' collections | Add, edit and delete products |
| Product search, filters and sorting | Search and filter inventory |
| Product details, photo galleries and wishlist | Manage categories and upload product photos |
| Brand, manufacturing and contact pages | Persist catalogue updates for the storefront |

The bundled seed, imported from the supplied WooCommerce backup, contains **127 published products** and **119 primary photos** served as responsive local WebP images. Once an admin catalogue has been created in persistent storage, it takes precedence over the seed.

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

Open the admin hostname directly and sign in. Staff can maintain categories, product information and photos; the public storefront reads the published catalogue when it opens. Back up both `catalogue.json` and the uploads directory from the persistent volume.

> Keep credentials in the server environment and out of Git. Do not expose private cost fields in the public catalogue.

## 📦 Catalogue maintenance

To regenerate the bundled seed from a WooCommerce CSV and matching uploads archive, install Pillow and run:

```bash
python scripts/import_woocommerce_backup.py products.csv uploads.zip
```

Product details can also be maintained directly in `src/catalogue.ts`. Preserve unique IDs for distinct variants. Do not migrate original website cost fields; raw HTML is not rendered. An existing admin catalogue in persistent storage remains authoritative.

## 🧪 Verification

Run `npm run build` to validate the frontend. Before hosting, verify staff sign-in, category and product maintenance, photo uploads and public catalogue visibility against a persistent test catalogue.

---

<p align="center">
  <img src="public/media/ymac-logo.png" alt="Y-MAC logo" width="120">
</p>

<p align="center">
  <strong>Y-MAC Footwear</strong><br>
  Designed for every step. Built for the digital experience.<br><br>
  <a href="https://ymacfootwear.com/">Website</a> · <a href="https://github.com/anulmethnula">Developer</a>
</p>
