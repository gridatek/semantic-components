import { Component, ViewEncapsulation } from '@angular/core';
import { DemoContainer } from '../../../../components/demo-container/demo-container';
import { RtlItemDemo } from './rtl-item-demo';

@Component({
  selector: 'app-rtl-item-demo-container',
  imports: [DemoContainer, RtlItemDemo],
  template: `
    <app-demo-container
      title="RTL"
      demoUrl="/demos/item/rtl-item-demo"
      [code]="code"
    >
      <app-rtl-item-demo />
    </app-demo-container>
  `,
  host: { class: 'block w-full' },
  encapsulation: ViewEncapsulation.None,
})
export class RtlItemDemoContainer {
  private readonly code = `import { Dir } from '@angular/cdk/bidi';
import { Component, LOCALE_ID, ViewEncapsulation } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  ScButton,
  ScItem,
  ScItemActions,
  ScItemBody,
  ScItemDescription,
  ScItemMedia,
  ScItemTitle,
} from '@semantic-components/ui';
import {
  SiBadgeCheckIcon,
  SiChevronLeftIcon,
  SiShieldExclamationPointIcon,
} from '@semantic-icons/lucide-icons';

/** In a right-to-left page: the media on the right, the actions on the left. */
@Component({
  selector: 'app-rtl-item-demo',
  imports: [
    RouterLink,
    Dir,
    ScButton,
    ScItem,
    ScItemActions,
    ScItemBody,
    ScItemDescription,
    ScItemMedia,
    ScItemTitle,
    SiShieldExclamationPointIcon,
    SiBadgeCheckIcon,
    SiChevronLeftIcon,
  ],
  template: \`
    <div dir="rtl" lang="ar" class="flex w-full max-w-md flex-col gap-6">
      <div scItem variant="outline">
        <div scItemMedia variant="icon">
          <svg siShieldExclamationPointIcon></svg>
        </div>
        <div scItemBody>
          <div scItemTitle>تنبيه أمني</div>
          <p scItemDescription>تم رصد تسجيل دخول من جهاز غير معروف.</p>
        </div>
        <div scItemActions>
          <button scButton size="sm" variant="outline">مراجعة</button>
        </div>
      </div>
      <a scItem variant="outline" size="sm" routerLink="." fragment="rtl">
        <div scItemMedia><svg siBadgeCheckIcon class="size-5"></svg></div>
        <div scItemBody>
          <div scItemTitle>تم التحقق من ملفك الشخصي.</div>
        </div>
        <div scItemActions>
          <svg siChevronLeftIcon class="size-4"></svg>
        </div>
      </a>
    </div>
  \`,
  providers: [{ provide: LOCALE_ID, useValue: 'ar' }],
  host: { class: 'flex w-full justify-center' },
  encapsulation: ViewEncapsulation.None,
})
export class RtlItemDemo {}`;
}
