import { DOCUMENT } from '@angular/common';
import { Service, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { RouterStateSnapshot, TitleStrategy } from '@angular/router';

/** The site's address: canonical links and preview tags are absolute. */
export const SITE_ORIGIN = 'https://semantic-components.com';

/** For a page with no lead paragraph; also index.html's. */
export const SITE_DESCRIPTION =
  'An accessible, semi-headless UI library for Angular: shadcn/ui’s eight styles, or your own, with Tailwind CSS.';

const SITE_NAME = 'Semantic Components';

/**
 * What search engines and link previews read of a page (docs/seo.md): its
 * title, description and canonical address, with the Open Graph and Twitter
 * tags. Set at each navigation, rendered into the prerendered HTML too.
 */
@Service()
export class PageMeta {
  private readonly meta = inject(Meta);
  private readonly title = inject(Title);
  private readonly document = inject(DOCUMENT);

  /**
   * A new page: its title and address; the site's description until the page
   * gives its own. `robots`: its `robots` meta tag (`noindex` for "not
   * found"), none for the others.
   */
  page(title: string, path: string, robots?: string): void {
    const url = SITE_ORIGIN + path;
    this.title.setTitle(title);
    this.tag('property', 'og:title', title);
    this.tag('name', 'twitter:title', title);
    this.tag('property', 'og:url', url);
    this.tag('property', 'og:type', 'website');
    this.tag('property', 'og:site_name', SITE_NAME);
    this.tag('property', 'og:image', `${SITE_ORIGIN}/images/og.png`);
    this.tag('property', 'og:image:width', '1200');
    this.tag('property', 'og:image:height', '630');
    this.tag('name', 'twitter:card', 'summary_large_image');
    this.canonical(url);
    this.describe(SITE_DESCRIPTION);
    if (robots) this.tag('name', 'robots', robots);
    else this.meta.removeTag('name="robots"');
  }

  /** The page's own description: its lead paragraph (`appPageDescription`). */
  describe(description: string): void {
    this.tag('name', 'description', description);
    this.tag('property', 'og:description', description);
    this.tag('name', 'twitter:description', description);
  }

  private tag(attr: 'name' | 'property', key: string, content: string): void {
    this.meta.updateTag({ [attr]: key, content }, `${attr}="${key}"`);
  }

  private canonical(href: string): void {
    let link = this.document.head.querySelector<HTMLLinkElement>(
      'link[rel="canonical"]',
    );
    if (!link) {
      link = this.document.createElement('link');
      link.setAttribute('rel', 'canonical');
      this.document.head.appendChild(link);
    }
    link.setAttribute('href', href);
  }
}

/**
 * The router's title strategy: each route's `title`, and with it the page's
 * other tags (PageMeta). Its address without query or fragment.
 */
@Service({ autoProvided: false })
export class PageMetaTitleStrategy extends TitleStrategy {
  private readonly pageMeta = inject(PageMeta);

  override updateTitle(snapshot: RouterStateSnapshot): void {
    const path = snapshot.url.split(/[?#]/)[0];
    let route = snapshot.root;
    while (route.firstChild) route = route.firstChild;
    this.pageMeta.page(
      this.buildTitle(snapshot) ?? SITE_NAME,
      path,
      route.data['robots'],
    );
  }
}
