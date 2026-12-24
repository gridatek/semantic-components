import { Component, ViewEncapsulation } from '@angular/core';
import { ScLink } from '@semantic-components/ui';
import { SiDribbbleIcon } from '@semantic-icons/simple-icons/dribbble-icon';
import { SiFacebookIcon } from '@semantic-icons/simple-icons/facebook-icon';
import { SiGitHubIcon } from '@semantic-icons/simple-icons/git-hub-icon';
import { SiXIcon } from '@semantic-icons/simple-icons/x-icon';

/**
 * The profile's links to its social networks. Apart from the page: X's icon
 * has the selector of Lucide's close icon, which the page uses.
 */
@Component({
  selector: 'app-social-links',
  imports: [ScLink, SiDribbbleIcon, SiFacebookIcon, SiGitHubIcon, SiXIcon],
  template: `
    <ul
      i18n-aria-label="@@userProfile.socialProfiles"
      class="flex items-center gap-2"
      aria-label="Social profiles"
    >
      @for (link of socials; track link.label) {
        <li>
          <a
            scLink
            variant="outline"
            size="icon"
            class="rounded-full"
            [href]="link.href"
            target="_blank"
            rel="noopener"
          >
            @switch (link.label) {
              @case ('Facebook') {
                <svg siFacebookIcon fill="currentColor"></svg>
              }
              @case ('X') {
                <svg siXIcon fill="currentColor"></svg>
              }
              @case ('GitHub') {
                <svg siGitHubIcon fill="currentColor"></svg>
              }
              @case ('Dribbble') {
                <svg siDribbbleIcon fill="currentColor"></svg>
              }
            }
            <span class="sr-only">{{ link.label }}</span>
          </a>
        </li>
      }
    </ul>
  `,
  host: { class: 'block' },
  encapsulation: ViewEncapsulation.None,
})
export class SocialLinks {
  private readonly socials = [
    {
      label: $localize`:@@userProfile.facebook:Facebook`,
      href: 'https://www.facebook.com/wrappixel',
    },
    { label: 'X', href: 'https://x.com' },
    {
      label: $localize`:@@userProfile.github:GitHub`,
      href: 'https://github.com/gridatek/semantic-components',
    },
    {
      label: $localize`:@@userProfile.dribbble:Dribbble`,
      href: 'https://dribbble.com/wrappixel',
    },
  ];
}
