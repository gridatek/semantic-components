// Cloudflare Pages: a page, in the visitor's style. The build has every page in
// lyra at its address, and in each other style under `_styles/<style>/`
// (scripts/prerender-styles.mjs): the `sc-style` cookie says which to send, at
// the same address. Called for pages only (`_routes.json`). See docs/seo.md.
export default {
  async fetch(request, env) {
    const [, style] =
      request.headers.get('cookie')?.match(/(?:^|;\s*)sc-style=(\w+)/) ?? [];
    let page;
    if (style) {
      const url = new URL(request.url);
      url.pathname = `/_styles/${style}${url.pathname}`;
      page = await env.ASSETS.fetch(new Request(url, request));
    }
    // No style saved, or no such page in it (lyra's are at their own address;
    // an address that moved, one ending with a slash): the address itself.
    if (!page || (page.status !== 200 && page.status !== 304)) {
      const own = await env.ASSETS.fetch(request);
      // Unknown there too: the style's "Page not found".
      if (!page || own.status !== 404) page = own;
    }
    // The browser's copy is good for this cookie only.
    page = new Response(page.body, page);
    page.headers.append('Vary', 'Cookie');
    return page;
  },
};
