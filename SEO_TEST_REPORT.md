# BOOKSNOW SEO validation report

**Date:** 2026-12-07  
**Validation target:** local production build at `http://localhost:3000`; no production hostname was available.

## Results

| Check | Result |
|---|---|
| `npm run build` | Pass. Next.js 16.5.0 compiled, TypeScript completed, and all 534 static pages were generated, including 500 product pages and the new customer/policy routes. |
| Lint script | Not configured in `package.json`; there is no `lint` script. |
| Homepage response | HTTP 200; rendered title is `Online Books &amp; Stationery Store in Rewari | BOOKSNOW`. |
| Product response | HTTP 200; title, H1, product-specific description and relative canonical are present in the initial HTML. |
| Product JSON-LD | Product and BreadcrumbList blocks parse as JSON. Product schema includes source catalog price, INR, availability, SKU when present, and image paths. |
| Curated collection response | HTTP 200 with collection-specific title and canonical. |
| Filtered collection response | `noindex, follow`; canonical excludes sorting/filter query parameters. |
| Generated tag collection | `noindex, follow`. |
| `robots.txt` | HTTP 200; allows public crawling and references the sitemap on the request host. |
| `sitemap.xml` | HTTP 200; valid XML with 510 URLs: home, collections index, contact, seven curated directories and 500 products. A product URL was confirmed present. |
| Unknown product route | HTTP 404. |
| About page | HTTP 200; rendered H1 and catalog content. |
| FAQ page | HTTP 200; rendered H1 and current-capability answers. |
| Empty blog archive | HTTP 200 and `noindex, follow`; not present in sitemap until a post is published. |
| Vercel Preview indexing safeguard | Implemented through `VERCEL_ENV`; preview build behavior was not exercised in this production-mode local build. |
| Customer/policy routes | All 16 checked routes returned HTTP 200 with `noindex, follow`: cart, checkout, payment, account, login, registration, password reset, orders, tracking, confirmation, wishlist and five policy pages. |
| Lighthouse / Core Web Vitals | Not run. No production URL or field data was available. |
| Google Rich Results Test / Schema.org Validator | Not run against a publicly reachable URL. Local JSON-LD syntax and expected schema blocks were inspected. |
| Mobile browser review | Not run. Existing responsive CSS is retained; new product layout has a mobile breakpoint. |

The local canonical is path-relative because `NEXT_PUBLIC_SITE_URL` is not set. Set it to the verified HTTPS production origin and rebuild before deployment to emit absolute canonicals, absolute Organization information and social image URLs. The sitemap uses the incoming request host when that variable is absent; the local sitemap therefore contains `localhost`, not a production hostname. The final local sitemap contains 512 URLs, excluding the empty blog archive.
