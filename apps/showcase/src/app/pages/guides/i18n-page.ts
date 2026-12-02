import { Component, ViewEncapsulation } from '@angular/core';
import { ScFrame, ScTypeset } from '@semantic-components/ui';
import {
  ScCodeBlock,
  ScCodeBlockActions,
  ScCodeBlockContent,
  ScCodeBlockCopy,
  ScCodeBlockHeader,
  ScCodeBlockTitle,
} from '@semantic-components/ui/code-block';
import { SiCheckIcon, SiCopyIcon } from '@semantic-icons/lucide-icons';
import { DocCode } from '../../components/doc-code/doc-code';
import { PackageManagerInstall } from '../../components/package-manager-install/package-manager-install';
import { PageDescription } from '../../components/page-description/page-description';
import { TocHeading } from '../../components/toc/toc-heading';

interface Step {
  title: string;
  text: string;
  file: string;
  language: string;
  code: string;
}

@Component({
  selector: 'app-i18n-page',
  imports: [
    PageDescription,
    DocCode,
    ScFrame,
    ScCodeBlock,
    ScCodeBlockHeader,
    ScCodeBlockTitle,
    ScCodeBlockActions,
    ScCodeBlockCopy,
    ScCodeBlockContent,
    TocHeading,
    SiCheckIcon,
    SiCopyIcon,
    ScTypeset,
    PackageManagerInstall,
  ],
  template: `
    <div class="space-y-12">
      <div class="space-y-2">
        <h1 scTypeset>Internationalization</h1>
        <p appPageDescription class="text-muted-foreground">
          The components have no text of their own: your templates hold it, so
          they translate with the rest of your app, whichever way you translate
          it.
        </p>
        <p>
          Angular's i18n works in two ways. Its usual one builds the app once
          per language (<code scTypeset>ng build --localize</code>: an
          <code scTypeset>/en/</code>, an <code scTypeset>/fr/</code>…). The
          other builds it once, and the browser loads the language's
          translations when the app starts. This page sets up the second, with
          <code scTypeset>&#64;semantic-components/ui/i18n</code>: it picks the
          language, loads its translations before the app starts, and sets the
          page's language and direction (right to left for Arabic). One build to
          deploy; changing language reloads the page. The dashboard app works
          this way, in English, French and Arabic.
        </p>
      </div>

      <section class="space-y-4">
        <h2 scTypeset appToc>1. Install Angular's localize</h2>
        <p>
          Then add
          <code scTypeset>&#64;angular/localize/init</code>
          to your build's
          <code scTypeset>polyfills</code>
          and
          <code scTypeset>&#64;angular/localize</code>
          to your app's tsconfig
          <code scTypeset>types</code>. Leave out the
          <code scTypeset>localize</code>
          build option: it makes one build per locale.
        </p>
        <app-package-manager-install packages="@angular/localize" />
      </section>

      @for (step of steps; track step.file; let i = $index) {
        <section class="space-y-4">
          <h2 scTypeset appToc>{{ i + 2 }}. {{ step.title }}</h2>
          <p>{{ step.text }}</p>
          <div scCodeBlock>
            <div scCodeBlockHeader>
              <div scCodeBlockTitle>{{ step.file }}</div>
              <div scCodeBlockActions>
                <button [scCodeBlockCopy]="step.code" #copy="scCodeBlockCopy">
                  @if (copy.copied()) {
                    <svg siCheckIcon></svg>
                  } @else {
                    <svg siCopyIcon></svg>
                  }
                  <span class="sr-only">Copy to clipboard</span>
                </button>
              </div>
            </div>
            <pre
              scCodeBlockContent
              [code]="step.code"
              [language]="step.language"
            ></pre>
          </div>
        </section>
      }

      <section class="space-y-4">
        <h2 scTypeset appToc>How the locale is chosen</h2>
        <ul class="list-disc space-y-2 ps-6">
          <li>
            The one chosen before (kept in a cookie), if it is still offered.
          </li>
          <li>
            Else the first of the browser's languages that the app offers — or
            its base:
            <code scTypeset>fr-CA</code>
            gives
            <code scTypeset>fr</code>.
          </li>
          <li>Else the source locale.</li>
        </ul>
        <p>
          If its translations fail to load, the app starts in the source locale
          and says why in the console. A message missing from a file shows its
          source text.
          <code scTypeset>&lt;html dir&gt;</code>
          is the locale's
          <code scTypeset>dir</code> when you give one, else the platform's
          (<code scTypeset>Intl.Locale#getTextInfo()</code>). Angular's
          <code scTypeset>LOCALE_ID</code>
          follows the locale, and with it the components' dates, numbers and
          calendars. They have no
          <code scTypeset>locale</code>
          input: a section in another locale provides
          <code scTypeset>LOCALE_ID</code>
          on its component —
          <code scTypeset
            >providers: [&#123; provide: LOCALE_ID, useValue: 'fr' &#125;]</code
          >
          — and every part inside follows it.
        </p>
      </section>

      <section class="space-y-4">
        <h2 scTypeset appToc>The week's first day</h2>
        <p>
          Each locale has its own, from <code scTypeset>Intl</code>: Saturday
          for <code scTypeset>ar</code>; where the browser can't tell (Firefox),
          Sunday, as <code scTypeset>en-US</code> — Angular's default locale,
          and the library's. Where yours differs, say it in the config:
          <code scTypeset>firstDayOfWeek</code> on the locale, by the day's name
          — <code scTypeset>'mon'</code> to <code scTypeset>'sun'</code>, as
          Unicode writes them.
        </p>
        <p>
          <code scTypeset>Intl</code> follows the week as it is lived: in
          Morocco it starts on Monday, Sunday being a day off. Yet in Arabic
          Sunday is the first day by its name — الأحد, from أحد, one; the days
          to Thursday are numbered after it — and many people count from it. Set
          Sunday where your users do.
        </p>
        <app-doc-code [code]="weekStartCode" />
        <p>
          The locale Angular is given then carries it, as Unicode writes it —
          <code scTypeset>ar-u-fw-sun</code> — and every calendar and picker
          starts its weeks there. Its translations and
          <code scTypeset>&lt;html lang&gt;</code> keep the locale's id. One
          calendar can still say its own: its
          <code scTypeset>firstDayOfWeek</code> input.
        </p>
        <p>
          The user's choice comes first, when your app offers one:
          <code scTypeset>injectFirstDayOfWeek()</code> — always a day: theirs
          once they pick (kept as the cookie
          <code scTypeset>sc-first-day-of-week</code>, read on the server too;
          their other tabs follow at once), else the locale's. Then a calendar's
          own <code scTypeset>firstDayOfWeek</code>, then the locale's — your
          setting on it included — then Sunday, as <code scTypeset>en-US</code>,
          where the browser can't tell.
        </p>
        <p>
          A locale with its country works alike:
          <code scTypeset>ar-MA</code> (Morocco) is given as
          <code scTypeset>ar-MA-u-fw-sun</code>, its country kept. Its id is the
          key of its locale data (<code scTypeset>'ar-MA'</code>, from
          <code scTypeset>@angular/common/locales/ar-MA</code>) and the name of
          its translations (<code scTypeset>i18n/ar-MA.json</code>), unless it
          reads another locale's (below).
        </p>
      </section>

      <section class="space-y-4">
        <h2 scTypeset appToc>Digits</h2>
        <p>
          Each locale writes its own digits, from
          <code scTypeset>Intl</code>. Where yours differs, set
          <code scTypeset>numberingSystem</code> on the locale —
          <code scTypeset>'latn'</code> 123, <code scTypeset>'arab'</code> ١٢٣,
          <code scTypeset>'arabext'</code> ۱۲۳ — and it travels in the locale
          tag as <code scTypeset>ar-u-nu-latn</code>.
        </p>
        <p>
          The user's choice comes first, when your app offers one:
          <code scTypeset>injectNumberingSystem()</code>, kept as the cookie
          <code scTypeset>sc-numbering-system</code> — and their clock,
          <code scTypeset>injectHourCycle()</code> (12 or 24 hours, kept as
          <code scTypeset>sc-hour-cycle</code>). Every part shows its numbers,
          dates and times in them at once, and the user's other tabs follow;
          values and what is typed stay Latin. Your own numbers match with
          <code scTypeset>injectFormatNumber()</code>, your dates with
          <code scTypeset>injectDisplayLocale()</code>. Angular's pipes read the
          locale once, at start: an app that keeps them reloads the page on a
          change.
        </p>
      </section>

      <section class="space-y-4">
        <h2 scTypeset appToc>One translation, several locales</h2>
        <p>
          Egyptian and Moroccan readers each get their own locale — months,
          digits, separators and clock from <code scTypeset>Intl</code> — from
          one translation: <code scTypeset>translationLocale</code> on a locale
          names the locale whose translations it reads. Its locale data, its
          <code scTypeset>&lt;html lang&gt;</code> and the locale Angular is
          given stay its own. Naming the source locale loads nothing:
          <code scTypeset>en-GB</code> reads <code scTypeset>en</code>'s
          templates. Left out, a locale reads its own.
        </p>
        <app-doc-code [code]="translationLocaleCode" />
      </section>

      <section class="space-y-4">
        <h2 scTypeset appToc>ScI18n</h2>
        <div scFrame class="overflow-x-auto">
          <table class="w-full text-sm">
            <thead class="bg-muted/50">
              <tr>
                <th class="p-3 text-start font-medium">Member</th>
                <th class="p-3 text-start font-medium">Description</th>
              </tr>
            </thead>
            <tbody class="divide-y">
              @for (member of members; track member[0]) {
                <tr>
                  <td class="p-3 align-top">
                    <code scTypeset>{{ member[0] }}</code>
                  </td>
                  <td class="text-muted-foreground p-3">{{ member[1] }}</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </section>

      <section class="space-y-4">
        <h2 scTypeset appToc>Limits</h2>
        <ul class="list-disc space-y-2 ps-6">
          <li>
            Switching reloads the page: Angular translates a template once, when
            it is created.
          </li>
          <li>
            The locale is not in the URL: no per-locale links, and search
            engines see the source locale.
          </li>
          <li>
            Angular doesn't check translations when it loads them: check them in
            CI against the extracted file (keys and placeholders).
          </li>
          <li>
            It runs in the browser: a server-rendered page is in the source
            locale — Angular evaluates a component's messages once per server
            process, so server-rendered locales need its build-time i18n, a
            build per locale.
          </li>
        </ul>
      </section>
    </div>
  `,
  encapsulation: ViewEncapsulation.None,
})
export default class I18nPage {
  private readonly weekStartCode = `export const I18N: ScI18nConfig = {
  sourceLocale: 'en',
  locales: [
    { id: 'en', label: 'English' },
    { id: 'fr', label: 'Français' },
    // Sunday: Intl says Saturday for ar.
    { id: 'ar', label: 'العربية', dir: 'rtl', firstDayOfWeek: 'sun' },
    // Morocco: Intl says Monday (Sunday is off); Sunday here, the first by its name.
    { id: 'ar-MA', label: 'العربية (المغرب)', dir: 'rtl', firstDayOfWeek: 'sun' },
  ],
  localeData: {
    fr: () => import('@angular/common/locales/fr'),
    ar: () => import('@angular/common/locales/ar'),
    'ar-MA': () => import('@angular/common/locales/ar-MA'),
  },
};`;

  private readonly translationLocaleCode = `export const I18N: ScI18nConfig = {
  sourceLocale: 'en',
  locales: [
    { id: 'en', label: 'English' },
    // Both read i18n/ar.json; each is still its own locale.
    { id: 'ar-EG', label: 'العربية (مصر)', dir: 'rtl', translationLocale: 'ar' },
    { id: 'ar-MA', label: 'العربية (المغرب)', dir: 'rtl', translationLocale: 'ar' },
  ],
  localeData: {
    'ar-EG': () => import('@angular/common/locales/ar-EG'),
    'ar-MA': () => import('@angular/common/locales/ar-MA'),
  },
};`;

  private readonly steps: readonly Step[] = [
    {
      title: 'List your locales',
      text: "The source locale (your templates' language) and the others, each named in its own language. A locale's dir wins over the platform's guess.",
      file: 'i18n.ts',
      language: 'typescript',
      code: `import type { ScI18nConfig } from '@semantic-components/ui/i18n';

export const I18N: ScI18nConfig = {
  sourceLocale: 'en',
  locales: [
    { id: 'en', label: 'English' },
    { id: 'fr', label: 'Français' },
    { id: 'ar', label: 'العربية', dir: 'rtl' },
  ],
  // For Angular's pipes (date, number…): each its own chunk.
  localeData: {
    fr: () => import('@angular/common/locales/fr'),
    ar: () => import('@angular/common/locales/ar'),
  },
};`,
    },
    {
      title: 'Load the locale first',
      text: "In main.ts, before the app: its templates read their translations when they load, so the app's code is imported after.",
      file: 'main.ts',
      language: 'typescript',
      code: `import { bootstrapApplication } from '@angular/platform-browser';
import { loadLocale } from '@semantic-components/ui/i18n';
import { I18N } from './app/i18n';

await loadLocale(I18N);
const [{ App }, { appConfig }] = await Promise.all([
  import('./app/app'),
  import('./app/app.config'),
]);
bootstrapApplication(App, appConfig);`,
    },
    {
      title: 'Give the locales to the app',
      text: 'A feature of the library, withI18n(), for ScI18n — your switcher reads it.',
      file: 'app.config.ts',
      language: 'typescript',
      code: `import { provideSemanticComponents } from '@semantic-components/ui';
import { withI18n } from '@semantic-components/ui/i18n';
import { I18N } from './i18n';

export const appConfig: ApplicationConfig = {
  providers: [provideSemanticComponents({}, withI18n(I18N))],
};`,
    },
    {
      title: 'Mark and translate your text',
      text: 'Mark text with i18n attributes (custom ids keep the files readable) and $localize in code, extract it as JSON, then write one file per locale beside it, in public/i18n/<id>.json — the format of the extracted file. Copy placeholders and plural forms from it.',
      file: 'terminal',
      language: 'bash',
      code: `ng extract-i18n --format json --output-path public/i18n --out-file messages.json`,
    },
    {
      title: 'Write your switcher',
      text: 'From ScI18n, with any of the components — here a select. Each name in its own language (lang); choosing one reloads the page in it, and the user’s other tabs with it.',
      file: 'locale-select.html',
      language: 'angular-html',
      code: `<div scSelect [value]="i18n.locale.id" (valueChange)="i18n.setLocale($event)">
  <button scSelectTrigger aria-label="Language" i18n-aria-label>
    <span scSelectValue [attr.lang]="i18n.locale.id">{{ i18n.locale.label }}</span>
    <svg scSelectIcon siChevronDownIcon></svg>
  </button>
  <ng-template scSelectPortal>
    <div scSelectPopup>
      <div scSelectList>
        @for (locale of i18n.locales; track locale.id) {
          <div scSelectItem [value]="locale.id" [label]="locale.label" [attr.lang]="locale.id">
            <span scSelectItemText>{{ locale.label }}</span>
            <span scSelectItemIndicator><svg siCheckIcon></svg></span>
          </div>
        }
      </div>
    </div>
  </ng-template>
</div>`,
    },
  ];

  private readonly members = [
    ['locales', 'The locales offered.'],
    ['locale', 'The locale in use: { id, label, dir? }.'],
    ['dir', 'Its writing direction: ltr or rtl.'],
    [
      'setLocale(id)',
      'Keeps the choice and reloads the page in it; nothing for the locale in use or one not offered.',
    ],
  ];
}
