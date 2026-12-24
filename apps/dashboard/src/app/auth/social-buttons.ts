import { Component, ViewEncapsulation, input } from '@angular/core';
import { ScButton, ScSeparator } from '@semantic-components/ui';
import { SiGlobeIcon } from '@semantic-icons/lucide-icons';
import { SiGitHubIcon } from '@semantic-icons/simple-icons/git-hub-icon';

/** Sign in with Google or GitHub, then "or". */
@Component({
  selector: 'app-social-buttons',
  imports: [ScButton, ScSeparator, SiGitHubIcon, SiGlobeIcon],
  template: `
    <div class="grid grid-cols-2 gap-3">
      <button scButton variant="outline" type="button">
        <svg siGlobeIcon></svg>
        <ng-container i18n="@@auth.socialButtons.google">Google</ng-container>
      </button>
      <button scButton variant="outline" type="button">
        <svg siGitHubIcon fill="currentColor"></svg>
        <ng-container i18n="@@auth.socialButtons.github">GitHub</ng-container>
      </button>
    </div>
    <div class="text-muted-foreground flex items-center gap-3 text-sm">
      <div scSeparator class="flex-1"></div>
      <ng-container i18n="@@auth.socialButtons.orWithEmail"
        >or {{ action() }} with email</ng-container
      >
      <div scSeparator class="flex-1"></div>
    </div>
  `,
  host: { class: 'flex flex-col gap-6' },
  encapsulation: ViewEncapsulation.None,
})
export class SocialButtons {
  readonly action = input('sign in');
}
