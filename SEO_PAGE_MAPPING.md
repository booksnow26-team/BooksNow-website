# BOOKSNOW page and metadata map

The production host must be set as `NEXT_PUBLIC_SITE_URL` in Vercel and local deployment environments. Until then, metadata uses path-relative canonicals, while site-bound Organization JSON-LD is omitted. The sitemap and robots route use the incoming host as a fallback; verify the resulting host on the production deployment.

| URL pattern | Page title | Description approach | Canonical | Indexing |
|---|---|---|---|---|
| `/` | Online Books & Stationery Store in Rewari \| BOOKSNOW | General books, exam preparation, school books and stationery description | `/` (absolute when configured) | Index |
| `/collections` | Browse Books, School Supplies & Stationery \| BOOKSNOW | Describes the seven curated shelves | `/collections` (absolute when configured) | Index |
| `/collections/combos` | Buy Combos Online \| BOOKSNOW | Collection size and actual curated shelf | Clean collection path when configured | Index |
| `/collections/competitive-exam-books` | Buy Competitive Exam Books Online \| BOOKSNOW | Collection size and actual curated shelf | Clean collection path when configured | Index |
| `/collections/gift-items` | Buy Gift Items Online \| BOOKSNOW | Collection size and actual curated shelf | Clean collection path when configured | Index |
| `/collections/mppsc` | Buy MPPSC Books 2027 Online \| BOOKSNOW | Collection size and actual curated shelf | Clean collection path when configured | Index |
| `/collections/novel` | Buy Novels Online \| BOOKSNOW | Collection size and actual curated shelf | Clean collection path when configured | Index |
| `/collections/school-books` | Buy School Books Online \| BOOKSNOW | Collection size and actual curated shelf | Clean collection path when configured | Index |
| `/collections/stationery` | Buy Stationery Online \| BOOKSNOW | Collection size and actual curated shelf | Clean collection path when configured | Index |
| `/collections/[generated-tag]` | Collection-specific title | Derived from collection record | Self when configured | Noindex, follow |
| `/collections/[curated]?…` | Collection-specific title | Derived from collection record | Clean collection path | Noindex, follow |
| `/product/[handle]` | `[Product name] – Buy Online \| BOOKSNOW` | Excerpt of the product's own catalog description | Product path when configured | Index |
| `/contact` | Contact Us \| BOOKSNOW | Existing email, phone and Rewari contact page | `/contact` (absolute when configured) | Index |
| `/about-us` | About BOOKSNOW \| BOOKSNOW | Rewari-based catalog and product categories; ordering limitations are explicit | `/about-us` (absolute when configured) | Index |
| `/faqs` | FAQs \| BOOKSNOW | Answers reflect current catalog/contact options without unsupported delivery or policy claims | `/faqs` (absolute when configured) | Index |
| `/blog` | BooksNow Journal \| BOOKSNOW | Editorial archive; noindex while empty, index when published content exists | `/blog` | Conditional |
| `/blog/[slug]` | Article title \| BOOKSNOW | Editor-written article description | Article path | Index when published |
| `/cart` | Shopping Bag \| BOOKSNOW | Browser-persisted product bag; noindex | N/A | Noindex, follow |
| `/checkout` | Checkout \| BOOKSNOW | Checkout preview; form values are not sent or stored | N/A | Noindex, follow |
| `/payment` | Payment \| BOOKSNOW | Payment integration status; no payment data collected | N/A | Noindex, follow |
| `/account` | Your Account \| BOOKSNOW | Account-service status and navigation | N/A | Noindex, follow |
| `/account/login`, `/account/register`, `/account/reset-password` | Account action title \| BOOKSNOW | Front-end forms; no credentials transmitted or stored | N/A | Noindex, follow |
| `/wishlist` | Wishlist \| BOOKSNOW | Browser-persisted saved product IDs | N/A | Noindex, follow |
| `/orders`, `/order-tracking`, `/order-confirmation` | Order status title \| BOOKSNOW | Front-end status; no order backend | N/A | Noindex, follow |
| `/shipping-policy`, `/return-refund-policy`, `/privacy-policy`, `/terms-and-conditions`, `/cancellation-policy` | Policy title \| BOOKSNOW | Noindex until approved business policy terms are supplied | N/A | Noindex, follow |
| `/sitemap.xml` | XML document | Dynamic URLs for indexable routes only | N/A | Crawlable |
| `/robots.txt` | Text document | Allows public crawling and references sitemap | N/A | Crawlable |

Product pages and curated shelves are linked in server-rendered HTML. Query state is excluded from canonical URLs and query-filtered collection views receive `noindex,follow`.

## Not implemented as public landing pages

Customer-facing cart, account, checkout, payment and order routes now exist as front-end previews. Only the bag and wishlist persist locally; authentication, checkout, order lookup and payment are not connected. The blog registry is empty, policy pages are unpublished placeholders, and delivery rules still need confirmation.
