<p align="center">
  <img src="realestate-client/src/assets/jg-realtors-logo.jpg" alt="JG Realtors" width="160" />
</p>

# JG Realtors

A dual-mode luxury real estate web application built with **React + Vite** on the frontend and **Node.js + Express + MySQL (Sequelize)** on the backend.

One codebase automatically runs in **STATIC brochure mode** (when no backend is configured or reachable) or **LIVE property portal mode** (when the API is reachable and has at least one published listing).

---

## Features

### Dual-Mode Architecture
Mode detection runs once per visit inside `SiteModeProvider` (`GET ${VITE_API_URL}/api/properties?limit=1`, 4-second timeout) with a boot loader so the layout never flashes or switches mid-visit. No backend error messages are shown to visitors.

| Area | STATIC Mode (Brochure) | LIVE Mode (Portal) |
| :--- | :--- | :--- |
| **Data source** | Local `src/data/properties.js` + bundled images in `src/assets/properties/` | MySQL via Express API |
| **Home (`/`)** | Editorial hero, story section, showcase properties, contact CTA | Hero with search bar, featured & latest properties, browse by type |
| **Listings (`/listings`)** | Spacious brochure showcase (no filters/pagination) | 3-column grid with locality search, type/purpose/budget filters, sorting & pagination |
| **Detail (`/listings/:id`)** | Scrolling gallery, specs & direct contact channels | Scrolling gallery, specs, amenities & live enquiry form |
| **Contact (`/contact`)** | WhatsApp enquiry form (`+91 98716 50869`), phone, email & map from `.env` | WhatsApp enquiry form (also saved to MySQL), phone, email & map from `.env` |
| **Admin (`/admin`)** | Hidden in footer; shows calm unavailable notice | Full CMS when backend is reachable (even if 0 listings are published) |

### Design & Motion
- Custom CSS with CSS custom properties (`tokens.css`, `layout.css`, `admin.css`) — **no Tailwind**.
- Editorial typography (`Cormorant Garamond` + `Jost`) and 60-30-10 *Architectural Warmth* palette (`#F8F7F4`, `#1A2B2C`, `#C86D51` / `#A8553B`).
- Framer Motion (`[0.22, 1, 0.36, 1]` weighted reveals, parallax media, magnetic `"View Residence"` cursor on fine pointers) + Lenis smooth scroll with `prefers-reduced-motion` support.
- WCAG AA contrast (`>= 4.5:1` text, `>= 3:1` interactive input borders) and responsive breakpoints tested from `1440px` desktop down to `390px` mobile.

### Admin Panel & Security
- Single admin account seeded from `.env` via `bcryptjs` (cost 12); no public signup.
- JWT stored in an `httpOnly` cookie (`SameSite=Lax`, `Secure` in production).
- Server-side `requireAdmin` middleware guards every `/api/v1/admin/*` route.
- Rate limiting on login (`5 / 15 min`), enquiries (`10 / 15 min`), and general API (`120 / min`).
- Zod validation on all body/query/param inputs.
- Multer multi-photo upload (**JPG, PNG, WebP only**, **5 MB max/file**, up to 12 files) verified by extension, MIME type, and file magic bytes; automatic disk cleanup on rejection/deletion and transactional cover-photo switching.

---

## Project Structure

```text
.
├── Design.md                      # Design system tokens, palette & typography spec
├── realestate-client/             # React 19 + Vite 8 + React Router + custom CSS
│   ├── .env.example
│   └── src/
│       ├── assets/properties/     # Local images for offline STATIC mode
│       ├── assets/jg-realtors-logo.jpg
│       ├── components/            # Shared Navbar, Footer, Hero, PropertyCard,
│       │                          # WhatsAppContactForm, EnquiryForm, AdminLayout, motion/
│       ├── context/               # SiteModeContext (4s detection) & AuthContext
│       ├── data/properties.js     # Static brochure catalog (matches API schema)
│       ├── layouts/
│       │   ├── static/            # StaticHome, StaticListings, StaticContact
│       │   └── live/              # LiveHome, LiveListings, LiveContact
│       ├── pages/                 # Home, About, Listings, PropertyDetail, Contact, admin/
│       ├── services/              # api.js, publicApi.js, adminApi.js
│       ├── styles/                # tokens.css, layout.css, admin.css
│       └── utils/                 # formatters.js, contactConfig.js
└── realestate-server/             # Node.js + Express 5 + MySQL + Sequelize
    ├── .env.example
    ├── uploads/properties/        # Uploaded listing images (gitignored)
    └── src/
        ├── config/                # env.js, database.js
        ├── models/                # Admin, Property, PropertyImage, Enquiry
        ├── middleware/            # requireAdmin, rateLimiters, uploadImages, validate, errorHandler
        ├── routes/                # health, auth, property (/api & /api/v1), enquiry, admin
        ├── validators/            # Zod schemas
        └── scripts/               # syncDb, seedAdmin, offline check scripts
```

---

## Getting Started

### Prerequisites
- **Node.js** 20+ and **npm**
- **MySQL** 8+ *(only required for LIVE mode and `/admin`)*

### 1. Frontend Only (STATIC Brochure Mode)
```bash
cd realestate-client
npm install
cp .env.example .env
npm run dev
```
Leave `VITE_API_URL=` empty in `realestate-client/.env` to run immediately in **STATIC** mode with zero backend requests.

### 2. Full Stack (LIVE Portal Mode + Admin Panel)

**Configure & start the backend:**
```bash
cd realestate-server
npm install
cp .env.example .env
```
Fill in `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`, a 32+ character `JWT_SECRET`, and `ADMIN_NAME` / `ADMIN_EMAIL` / `ADMIN_PASSWORD` in `realestate-server/.env`.

Create the MySQL database, sync tables, seed the admin account, and start the server:
```sql
CREATE DATABASE jassi_realestate CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```
```bash
npm run db:sync
npm run seed:admin
npm run dev
```

**Configure & start the frontend:**
In `realestate-client/.env`:
```env
VITE_API_URL=http://localhost:5000
VITE_CONTACT_PHONE=+91 98716 50869
VITE_CONTACT_WHATSAPP=+91 98716 50869
VITE_CONTACT_EMAIL=your-email@domain.com
VITE_CONTACT_LOCATION=Your Office Address / City
VITE_MAP_EMBED_URL=https://www.google.com/maps/embed?pb=...
```
```bash
cd realestate-client
npm run dev
```

Visit `http://localhost:5173/admin/login` and sign in using the `ADMIN_EMAIL` and `ADMIN_PASSWORD` from `realestate-server/.env`. Once at least one property is **Published**, the public site switches automatically to **LIVE** mode on the next load.

---

## Scripts

### `realestate-client/`
| Command | Description |
| :--- | :--- |
| `npm run dev` | Start Vite dev server (`http://localhost:5173`) |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint across `src/` |

### `realestate-server/`
| Command | Description |
| :--- | :--- |
| `npm run dev` | Start Express API with `--watch` (`http://localhost:5000`) |
| `npm start` | Start Express API in production mode |
| `npm run db:sync` | Sync Sequelize schema to MySQL |
| `npm run seed:admin` | Idempotently create the single admin account from `.env` |
| `npm run check` | Run offline Phase 2 auth & app checks |

---

## API Routes

- **Public:** `GET /api/v1/health`, `GET /api/v1/properties` *(also aliased at `/api/properties`)*, `GET /api/v1/properties/types`, `GET /api/v1/properties/:id`, `POST /api/v1/enquiries` *(rate limited)*
- **Auth:** `POST /api/v1/auth/login` *(rate limited)*, `POST /api/v1/auth/logout`, `GET /api/v1/auth/me`
- **Admin (`requireAdmin`):** `GET /api/v1/admin/dashboard`, `GET/POST /api/v1/admin/properties`, `GET/PUT/DELETE /api/v1/admin/properties/:id`, `PATCH /api/v1/admin/properties/:id/publish`, `POST /api/v1/admin/properties/:id/images`, `PATCH /api/v1/admin/properties/:id/images/:imageId/cover`, `DELETE /api/v1/admin/properties/:id/images/:imageId`, `GET /api/v1/admin/enquiries`, `PATCH /api/v1/admin/enquiries/:id/status`, `DELETE /api/v1/admin/enquiries/:id`

---

## Verification

Offline automated test scripts verify routes, auth guards, forged JWT rejection, rate limiting, path traversal blocking, Zod schemas, and Multer magic-byte upload cleanup:

```bash
node realestate-server/src/scripts/checkPhase2.js
node realestate-server/src/scripts/checkPhase3.js
node realestate-server/src/scripts/checkPhase4.js
node realestate-server/src/scripts/checkPhase6.js
node realestate-server/src/scripts/checkDualMode.js
```

---

## Deployment Notes
- Never commit `.env` files or uploaded images (`uploads/properties/*`). Both are excluded by `.gitignore`.
- Set `NODE_ENV=production` and an HTTPS `CLIENT_ORIGIN` on the backend so `httpOnly` JWT cookies receive the `Secure` flag.
- Configure your static frontend host (Vercel / Netlify / Cloudflare Pages) to rewrite SPA paths (`/about`, `/listings`, `/listings/:id`, `/contact`, `/admin/*`) to `index.html`.
