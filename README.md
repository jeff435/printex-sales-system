# Printex Sales System

The public website for Printex Engineers: a fast, search-engine-friendly catalogue of printing
press spare parts with a "request a quote" button on every part.

It has **no database of its own**. Every part, price and stock level comes live from the
**Printex Inventory System** (a separate project) through its public, read-only API:

| Sales site page            | Inventory endpoint            |
| -------------------------- | ----------------------------- |
| Home, All parts, Category  | `GET /api/v1/public/parts`    |
| A part's page              | `GET /api/v1/public/parts/{slug}` |
| Sitemap                    | `GET /api/v1/public/sitemap`  |
| Categories                 | `GET /api/v1/categories`      |

Change a part in the inventory and the website follows within about five minutes.

## Look and feel

- **3D** (`components/three/`): a printing unit built from plain geometry in the browser (three.js via
  `@react-three/fiber`) — no model files to download. It turns on the home page, comes apart as you
  scroll on the About page (`ExplodeStory`), and shows meshing gears on Contact. It loads only in the
  browser, only while on screen, and is replaced by an animated illustration for visitors with
  reduced-motion, data-saver, no WebGL, or if it ever fails.
- **Instant search** (`components/InstantSearch.tsx`, `app/api/search`): matching parts appear while you
  type; without JavaScript the Search button opens the normal results page.
- **Machine pages** (`lib/machines.ts`, `app/machines/`): one landing page per press (SM 74, CD 74,
  SM 52) for searches like "Speedmaster SM 74 spare parts Kenya". Edit `lib/machines.ts` to add or
  correct a machine; only facts confirmed by the maker's own material are stated as facts.
- **Share preview and tab icon** are generated in `app/opengraph-image.tsx` and `app/icon.tsx`.

## What visitors never see

The public API is a whitelist. It never sends buying prices, suppliers, SKUs, register notes
or exact stock counts. Stock appears only as *In stock*, *Limited stock* or *Available on
request*. To hide prices as well, set `PUBLIC_SHOW_PRICES=false` on the inventory's host.

## Settings (`.env.example`)

| Variable                | What it is                                                      |
| ----------------------- | --------------------------------------------------------------- |
| `INVENTORY_API_URL`     | The inventory's API address (server side only)                  |
| `INVENTORY_WEB_URL`     | The inventory's website, where the built-in part photos live    |
| `NEXT_PUBLIC_SITE_URL`  | This website's final address, no trailing slash                 |
| `NEXT_PUBLIC_PHONE`     | Shown phone number (optional)                                   |
| `NEXT_PUBLIC_WHATSAPP`  | Digits only with country code, e.g. `254700000000` (optional)   |
| `NEXT_PUBLIC_EMAIL`     | Contact email (optional)                                        |

A contact channel that is left empty simply does not appear — nothing is invented.

## Run it

```bash
npm install
cp .env.example .env.local   # then edit it
npm run dev                  # http://localhost:3000
npm run build && npm start   # production build
```

## Deploy (Vercel)

1. Push this repo to GitHub.
2. Vercel -> **Add New -> Project** -> import `printex-sales-system`.
3. Add the variables above under **Settings -> Environment Variables**, then deploy.

## If the inventory is asleep

The inventory's free host sleeps when idle and takes up to a minute to wake. Every call here
waits and retries, results are cached for a few minutes, and a page that has been visited
keeps being served from that cache even while the inventory is asleep.
