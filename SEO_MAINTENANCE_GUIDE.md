# BOOKSNOW SEO maintenance

## At each catalog update

- Regenerate the catalog using `node scripts/prepare-catalog.mjs`, then inspect product titles, handles, descriptions, SKU, price, availability, image paths and `updated_at` values.
- Keep product handles stable. If a handle must change, add a 301 redirect from the old product URL to the correct replacement; do not redirect unrelated or deleted items to the home page.
- Rebuild and check a sample product route, its canonical, Product/Offer JSON-LD and sitemap entry.
- Keep only useful, maintained directory collections indexable. Generated product/tag collections and filtered/sorted query URLs should remain noindex and outside the sitemap.
- Add blog articles to `data/blog-posts.ts` only after human review. Supply a unique slug, useful description/body, real author, actual publish/modified dates, and a real featured image. Published articles automatically enter the sitemap and receive Article/BreadcrumbList metadata; the empty archive stays noindex.

## Monthly

- Review Search Console page indexing, query and Core Web Vitals reports.
- Inspect product pages with impressions but low clicks; improve titles and descriptions using accurate product details.
- Check crawl errors, broken internal links and missing product images.
- Verify the production site URL configuration and ensure preview deployments are not submitted as a production sitemap.
- Confirm business phone, email, address and local service details remain accurate before making public copy or structured-data changes.

## Before publishing business or content pages

- Obtain approved shipping, returns, cancellation, privacy, terms and customer-support wording from the business. Do not infer policy terms from storefront UI.
- Publish an article only when it has a human-reviewed author, useful original content, accurate publication and modification dates, and a real featured image. Add Article schema only then.
- Add GA4 only with the correct measurement ID and consent/privacy approach. Track commerce events only after the relevant interaction or actual transaction exists; deduplicate purchases by transaction ID and never include customer personal data.

## Annual/quarterly checks

- Verify Google Business Profile eligibility and business details against real-world operations.
- Recheck local landing-page messaging and remove claims such as same-day delivery if unavailable.
- Reassess product categories, discontinued inventory, redirects and sitemap quality.
