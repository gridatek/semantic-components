import { DatePipe } from '@angular/common';
import { Component, ViewEncapsulation } from '@angular/core';
import { ScTypeset } from '@semantic-components/ui';
// The repository's, not a project's.
// eslint-disable-next-line @nx/enforce-module-boundaries
import changelog from '../../../../../../CHANGELOG.md' with { loader: 'text' };
import { PageDescription } from '../../components/page-description/page-description';
import { TocHeading } from '../../components/toc/toc-heading';
import { parseChangelog } from '../../data/changelog';

/** The repository's CHANGELOG.md: each PR adds its changes there. */
@Component({
  selector: 'app-changelog-page',
  imports: [DatePipe, PageDescription, ScTypeset, TocHeading],
  template: `
    <div class="space-y-12">
      <div class="space-y-2">
        <h1 scTypeset>Changelog</h1>
        <p appPageDescription class="text-muted-foreground">
          What changed in each release, newest first.
        </p>
      </div>

      @for (release of releases; track release.title) {
        <section class="space-y-4">
          <h2 scTypeset appToc>{{ release.title }}</h2>
          <p class="text-muted-foreground text-sm">
            @if (release.date; as date) {
              <time [attr.datetime]="date">{{ date | date: 'longDate' }}</time>
            } @else {
              In the next release.
            }
          </p>
          @if (release.note) {
            <p>{{ release.note }}</p>
          }
          @for (group of release.groups; track group.title) {
            <h3 scTypeset>{{ group.title }}</h3>
            <ul class="list-disc space-y-2 ps-6">
              @for (change of group.changes; track $index) {
                <li>
                  @for (part of change; track $index) {
                    @if (part.code) {
                      <code scTypeset>{{ part.text }}</code>
                    } @else {
                      <span>{{ part.text }}</span>
                    }
                  }
                </li>
              }
            </ul>
          }
        </section>
      }
    </div>
  `,
  encapsulation: ViewEncapsulation.None,
})
export default class ChangelogPage {
  private readonly releases = parseChangelog(changelog);
}
