# Volsa

Marketing and headless storefront for Volsa Beauty, a brand that sells under-eye patches. The production domain is `https://volsabeauty.com`.

## Stack

- Next.js App Router, TypeScript, Tailwind
- Shopify Storefront API for catalog and cart
- GSAP ScrollTrigger for the homepage box-opening animation

## Local development

```bash
npm install
npm run dev
```

The site builds and runs without Shopify credentials. In that mode it uses the placeholder catalog in `src/data/catalog.ts`.

## Environment variables

Copy `.env.example` to `.env.local` and fill in what you have.

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Canonical site URL for metadata, sitemap, and Open Graph. Production default is `https://volsabeauty.com` if this is unset. |
| `SHOPIFY_STORE_DOMAIN` | Store domain only, for example `your-store.myshopify.com`. |
| `SHOPIFY_STOREFRONT_ACCESS_TOKEN` | Storefront API token. Sent as `X-Shopify-Storefront-Access-Token`. |
| `SHOPIFY_STOREFRONT_API_VERSION` | Optional. Defaults to `2026-10`. |

Keep the Storefront token on the server. Cart requests go through `/api/cart` so the token is not exposed in the browser.

## Connect Shopify

1. In Shopify admin, install the Headless channel and create a storefront.
2. Copy the Storefront API public or private token.
3. Add `SHOPIFY_STORE_DOMAIN` and `SHOPIFY_STOREFRONT_ACCESS_TOKEN` in Vercel and in `.env.local`.
4. Publish the products you want on the Headless channel.
5. Redeploy. Product listing, product pages, cart, and checkout will use the Storefront cart `checkoutUrl`.

Until those variables are set, prices stay clearly marked as placeholders and checkout stays disabled.

## Deploy on Vercel

1. Import this GitHub repo in Vercel.
2. Set the environment variables above for Production and Preview.
3. Deploy `main`. Vercel will auto-deploy later pushes to `main`.
4. In Squarespace DNS, point the domain at Vercel using the records Vercel shows for the project.
5. Set `NEXT_PUBLIC_SITE_URL` to the live `https://` domain.

`npm run build` and `npm run lint` should both pass before deploy.

## Brand fonts

All Round Gothic and Articulat CF are commercial fonts. The files are not in the repo yet.

1. Add the licensed files to `public/fonts/` using the names in `public/fonts/README.md`.
2. Redeploy. The CSS already lists those family names first.

Until the files are present, headings use Nunito and body/UI use Manrope.

## Product copy

Placeholder product copy, images, and prices live in `src/data/catalog.ts`. Marketing copy lives in `src/data/content.ts`.

## Scripts

```bash
npm run dev
npm run build
npm run lint
```
