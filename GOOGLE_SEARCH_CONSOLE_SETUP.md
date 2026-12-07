# Google Search Console setup

These steps require access to the BOOKSNOW domain registrar and Google account. No Search Console property or production domain was available during this repository task, so verification and indexing are not claimed.

1. Confirm the production hostname and set `NEXT_PUBLIC_SITE_URL` to its HTTPS origin in Vercel's Production environment. Redeploy and verify canonical URLs, Organization JSON-LD, `robots.txt`, and sitemap URLs use that host.
2. In Google Search Console, add a **Domain property** for the exact domain (without scheme or path).
3. Copy Google's DNS TXT verification value into the domain registrar's DNS settings. Wait for DNS propagation, then verify the property in Search Console. Do not remove the TXT record afterward.
4. Open the property and submit `https://<verified-host>/sitemap.xml` under **Sitemaps**. The sitemap currently contains the home, collections index, contact, about and FAQ pages, seven curated collections and 500 catalog product pages (512 URLs total).
5. Use **URL inspection** on the home page, each curated collection, and a representative product URL. Request indexing only after confirming the live URL is reachable, canonicalized correctly and contains the intended rendered content.
6. Review **Pages** for discovered, crawled, duplicate and excluded URLs. Generated tag collections and faceted collection URLs are intentionally noindex; review whether Google respects those directives.
7. Monitor **Core Web Vitals**, **HTTPS**, product rich-result enhancements, impressions, queries and clicks. Search Console data can take days or weeks to accumulate.

## After a product/catalog update

Confirm the product appears in `/product/[handle]`, the page reports the current price/availability, its canonical is clean, and the sitemap includes the route. Removed products currently return 404 only when removed from the source catalog and rebuilt; choose a real replacement or 404 policy before retiring established URLs.
