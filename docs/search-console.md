# Search Console: submitting the sitemap

How to tell Google (and Bing) about the website's pages: verify the domain, then submit `https://semantic-components.com/sitemap.xml`. The sitemap is written at each deploy (`scripts/prerender-finish.mjs`, see [seo.md](seo.md)).

## 1. Add and verify the site

1. Open [Google Search Console](https://search.google.com/search-console) and sign in with your Google account.
2. **Add property** → **Domain** → `semantic-components.com` (no `https://`). A Domain property covers every address on the domain: `https`, `http`, `www`, subdomains.
3. Google gives a **TXT record** (`google-site-verification=…`). Add it in Cloudflare: **Dashboard → semantic-components.com → DNS → Records → Add record**:
   - Type: **TXT**
   - Name: **`@`**
   - Content: the value from Google
   - Save.

   Search Console may offer to verify through Cloudflare automatically: that works too.

4. Back in Search Console: **Verify**. Usually immediate; DNS can take from a few minutes to a few hours.

Keep the TXT record: removing it removes the verification.

## 2. Submit the sitemap

1. Left menu: **Indexing → Sitemaps**.
2. **Add a new sitemap**: type `sitemap.xml` (the domain is already filled in) → **Submit**.
3. The status becomes **Success**, with the number of pages found (about 185).

No need to submit it again after a deploy: Google reads it again regularly, and it always lists the current pages.

## 3. Afterwards

- **Indexing → Pages**: what Google has indexed, and why a page isn't (a redirect, a duplicate, not crawled yet). Indexing takes from days to a few weeks.
- **URL Inspection** (the search bar at the top): paste a page's address (e.g. `https://semantic-components.com/docs/components/button`) to see how Google sees it; **Request indexing** to speed up an important page.
- **Performance**: the searches the site appears in, its clicks and positions.

## Bing

[Bing Webmaster Tools](https://www.bing.com/webmasters): sign in, and **Import from Google Search Console** — it takes the verified site and its sitemap. Bing's index also feeds DuckDuckGo and some AI search tools.

## Checking the sitemap yourself

```sh
curl -s https://semantic-components.com/robots.txt
curl -s https://semantic-components.com/sitemap.xml | head
```

`robots.txt` names the sitemap (`Sitemap: https://semantic-components.com/sitemap.xml`); the sitemap lists the pages, without the demos and the redirects.
