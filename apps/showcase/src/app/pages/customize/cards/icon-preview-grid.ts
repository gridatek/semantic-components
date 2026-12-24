import { Component, ViewEncapsulation } from '@angular/core';
import { ScCard, ScCardBody, ScFrame } from '@semantic-components/ui';
import {
  SiArrowLeftIcon,
  SiArrowRightIcon,
  SiCheckIcon,
  SiChevronDownIcon,
  SiChevronRightIcon,
  SiCircleExclamationPointIcon,
  SiCopyIcon,
  SiEllipsisIcon,
  SiLoaderCircleIcon,
  SiMinusIcon,
  SiPlusIcon,
  SiSearchIcon,
  SiSettingsIcon,
  SiShareIcon,
  SiShoppingBagIcon,
  SiTrashIcon,
} from '@semantic-icons/lucide-icons';

/** The icon library: sixteen icons, each in a small frame. */
@Component({
  selector: 'app-preview-icon-preview-grid',
  imports: [
    ScFrame,
    ScCard,
    ScCardBody,
    SiArrowLeftIcon,
    SiArrowRightIcon,
    SiCheckIcon,
    SiChevronDownIcon,
    SiChevronRightIcon,
    SiCircleExclamationPointIcon,
    SiCopyIcon,
    SiEllipsisIcon,
    SiLoaderCircleIcon,
    SiMinusIcon,
    SiPlusIcon,
    SiSearchIcon,
    SiSettingsIcon,
    SiShareIcon,
    SiShoppingBagIcon,
    SiTrashIcon,
  ],
  template: `
    <div scCard>
      <div scCardBody>
        <div
          class="grid grid-cols-8 place-items-center gap-4 *:flex *:size-8 *:items-center *:justify-center *:[&_svg]:size-4"
        >
          <span scFrame size="sm"><svg siCopyIcon></svg></span>
          <span scFrame size="sm"
            ><svg siCircleExclamationPointIcon></svg
          ></span>
          <span scFrame size="sm"><svg siTrashIcon></svg></span>
          <span scFrame size="sm"><svg siShareIcon></svg></span>
          <span scFrame size="sm"><svg siShoppingBagIcon></svg></span>
          <span scFrame size="sm"><svg siEllipsisIcon></svg></span>
          <span scFrame size="sm"><svg siLoaderCircleIcon></svg></span>
          <span scFrame size="sm"><svg siPlusIcon></svg></span>
          <span scFrame size="sm"><svg siMinusIcon></svg></span>
          <span scFrame size="sm"><svg siArrowLeftIcon></svg></span>
          <span scFrame size="sm"><svg siArrowRightIcon></svg></span>
          <span scFrame size="sm"><svg siCheckIcon></svg></span>
          <span scFrame size="sm"><svg siChevronDownIcon></svg></span>
          <span scFrame size="sm"><svg siChevronRightIcon></svg></span>
          <span scFrame size="sm"><svg siSearchIcon></svg></span>
          <span scFrame size="sm"><svg siSettingsIcon></svg></span>
        </div>
      </div>
    </div>
  `,
  host: { class: 'block w-full' },
  encapsulation: ViewEncapsulation.None,
})
export class PreviewIconPreviewGrid {}
