# BOOKSNOW SEO audit (baseline)

**Audit date:** 2026-12-07  
**Scope:** `booksnow-nextjs` source and bundled catalog. This is a repository audit; no production URL, Google Search Console property, analytics account, or Vercel deployment was available for live checks.

## Architecture

- Next.js 16.5.0, React 19.3.0, TypeScript 5.9, App Router, CSS in `app/globals.css`.
- Homepage (`app/page.tsx`) is a large Client Component. It imports a 500 item catalog, filters/sorts in the browser, and shows products through a modal. The initial HTML therefore does not expose the full catalog as crawlable product links.
- Collection index and dynamic `/collections/[handle]` routes exist. Collection listing view is client-rendered; the route resolves the collection server-side. The catalog has 500 full product records and 6,029 collection entries, of which a small set are curated directories and the majority are product/tag collections.
- Product details are static JSON under `public/data/products`; product data and images are generated from a supplied scrape. No database, commerce API, auth, checkout, order, wishlist or persisted cart implementation was found. The storefront README confirms it is front-end-only and does not process orders.
- `next/image` is used for logo, hero, collection and product art. No custom image loader or `next.config` image configuration.
- No Vercel config, environment file, sitemap, robots file, structured data or analytics integration found. No production canonical domain is configured.

## Findings and priority

### Critical

- **Homepage/product discovery:** no crawlable product detail URLs; product views are modal-only and catalog is client filtered. Search crawlers receive little product-specific content.
- **Production origin unknown:** no configured production hostname. Absolute canonical URLs and sitemap host cannot safely be finalized without it.
- **Storefront capability mismatch:** README says there is no ordering/checkout backend, while UI language implies shopping/cart/delivery and footer/contact data implies a Rewari storefront. Confirm actual delivery, ordering, physical-location and policy details before publishing promises or LocalBusiness claims.

### High

- Only root metadata exists; it is generic and missing metadataBase, canonical, Open Graph, Twitter and robots policy.
- Collection routes have no unique metadata, canonical, visible breadcrumb JSON-LD or server-rendered category text/product links. Client filters generate arbitrary query combinations.
- No product route or Product schema; no XML sitemap or robots policy.
- Existing home H1 is brand-led (“Big plans. Better books.”), while there is no crawlable catalog heading/content in the initial HTML.
- No meaningful business/about/FAQ/policy routes beyond `/contact`; footer contains phone, email and a street address, while the homepage makes promotional and delivery claims that need operational confirmation.

### Medium

- 6,022 generated collection/tag pages create substantial thin/near-duplicate page risk if all are indexed. The existing collection index exposes this broad taxonomy.
- Product cards are rendered as modal buttons or fragment links rather than stable product links. Pagination is “load more” client state with no crawlable page URLs.
- Filters and search are client-side; search/sort/facets have no noindex/canonical strategy. Price filters use history state and are not SSR-visible.
- Product records include rich descriptions, SKU, vendor, price, availability, images and timestamps; they can support accurate server-rendered pages and Product offers. Ratings/reviews are absent and must not be fabricated.
- Product assets have opaque generated filenames, but useful product-title alt text is present in current card/gallery images. Images use responsive `sizes`; hero is prioritized.
- Social footer links are placeholder fragments (`#instagram`, etc.), not verified profiles.

### Low

- Font setup does not use `next/font` (no custom font import observed in the inspected layout).
- No Lighthouse, field Core Web Vitals, production response, redirect, broken-link, or live schema validation can be assessed without a deployed URL.

## Page-level baseline

| Route | Baseline |
|---|---|
| `/` | One generic title/description at root layout; client-rendered catalog; one H1; no canonical/schema |
| `/collections` | No route-specific metadata; client-filtered directory index; generated collections included |
| `/collections/[handle]` | Server resolves catalog entry, then client-renders products; no metadata/canonical/schema; query facets unrestricted |
| `/contact` | Static page exists; no route-specific metadata/schema |
| Product URLs | None; product detail appears in client modal only |
| `/cart`, `/checkout`, `/account`, `/blog`, policies | Not implemented as functional routes; do not create policy/order claims without source facts |

## Initial recommendations

1. Add a server-rendered product detail route from the bundled product records, with unique metadata, canonical when a production origin is configured, breadcrumbs and truthful Product/Offer JSON-LD.
2. Add metadata for the home, curated collections, collection index and contact route. Noindex query-filtered/search URLs and the broad generated tag index.
3. Restrict indexable collection landing pages and sitemap entries to curated, useful directories; do not expose thousands of thin tag pages as landing pages.
4. Generate sitemap and robots metadata from the actual host/configuration and exclude filter/search/private routes. Confirm production hostname before setting the production canonical base.
5. Add internal HTML links from the home and collections to product URLs. Retain current shopping presentation where possible.
6. Verify Rewari service area, address, support details, policy and ordering claims with the business before adding local schema or new policy pages.
7. After implementation, build and inspect rendered responses locally. Production indexing, PageSpeed/Lighthouse, Search Console and rich-result validation remain external checks.
