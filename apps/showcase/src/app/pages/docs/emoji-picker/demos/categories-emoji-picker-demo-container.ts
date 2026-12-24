import { Component, ViewEncapsulation } from '@angular/core';
import { DemoContainer } from '../../../../components/demo-container/demo-container';
import { CategoriesEmojiPickerDemo } from './categories-emoji-picker-demo';

@Component({
  selector: 'app-categories-emoji-picker-demo-container',
  imports: [DemoContainer, CategoriesEmojiPickerDemo],
  template: `
    <app-demo-container
      title="Categories and recent emojis"
      demoUrl="/demos/emoji-picker/categories-emoji-picker-demo"
      [code]="code"
    >
      <app-categories-emoji-picker-demo />
    </app-demo-container>
  `,
  host: { class: 'block w-full' },
  encapsulation: ViewEncapsulation.None,
})
export class CategoriesEmojiPickerDemoContainer {
  private readonly code = `import { Component, ViewEncapsulation, signal } from '@angular/core';
import { ScFrame, ScSpinner } from '@semantic-components/ui';
import {
  type ScEmoji,
  ScEmojiPicker,
  ScEmojiPickerAnnouncer,
  ScEmojiPickerCategoryButton,
  ScEmojiPickerCategoryNav,
  ScEmojiPickerEmpty,
  ScEmojiPickerError,
  ScEmojiPickerList,
  ScEmojiPickerLoading,
  ScEmojiPickerSearch,
  ScEmojiPickerSearchField,
  ScEmojiPickerViewport,
} from '@semantic-components/ui/emoji-picker';
import {
  SiClockIcon,
  SiFaceSlightlySmilingIcon,
  SiFlagIcon,
  SiHandIcon,
  SiHeartIcon,
  SiLightbulbIcon,
  SiLoaderCircleIcon,
  SiPawPrintIcon,
  SiPizzaIcon,
  SiPlaneIcon,
  SiSearchIcon,
  SiVolleyballIcon,
} from '@semantic-icons/lucide-icons';

/** Category buttons with your icons, and the recent emojis first. */
@Component({
  selector: 'app-categories-emoji-picker-demo',
  imports: [
    ScFrame,
    ScEmojiPicker,
    ScEmojiPickerCategoryNav,
    ScEmojiPickerCategoryButton,
    ScEmojiPickerSearchField,
    ScEmojiPickerSearch,
    ScEmojiPickerViewport,
    ScEmojiPickerLoading,
    ScEmojiPickerEmpty,
    ScEmojiPickerError,
    ScEmojiPickerAnnouncer,
    ScEmojiPickerList,
    ScSpinner,
    SiClockIcon,
    SiFaceSlightlySmilingIcon,
    SiHandIcon,
    SiPawPrintIcon,
    SiPizzaIcon,
    SiPlaneIcon,
    SiVolleyballIcon,
    SiLightbulbIcon,
    SiHeartIcon,
    SiFlagIcon,
    SiSearchIcon,
    SiLoaderCircleIcon,
  ],
  template: \`
    <div
      scEmojiPicker
      scFrame
      recentLabel="Recently used"
      [(recent)]="recent"
      #picker="scEmojiPicker"
    >
      <div scEmojiPickerCategoryNav aria-label="Emoji categories">
        @for (category of picker.categories(); track category.key) {
          <button [scEmojiPickerCategoryButton]="category">
            @switch (category.key) {
              @case ('recent') {
                <svg siClockIcon></svg>
              }
              @case ('smileys-emotion') {
                <svg siFaceSlightlySmilingIcon></svg>
              }
              @case ('people-body') {
                <svg siHandIcon></svg>
              }
              @case ('animals-nature') {
                <svg siPawPrintIcon></svg>
              }
              @case ('food-drink') {
                <svg siPizzaIcon></svg>
              }
              @case ('travel-places') {
                <svg siPlaneIcon></svg>
              }
              @case ('activities') {
                <svg siVolleyballIcon></svg>
              }
              @case ('objects') {
                <svg siLightbulbIcon></svg>
              }
              @case ('symbols') {
                <svg siHeartIcon></svg>
              }
              @case ('flags') {
                <svg siFlagIcon></svg>
              }
            }
          </button>
        }
      </div>
      <div scEmojiPickerSearchField>
        <svg siSearchIcon></svg>
        <input
          scEmojiPickerSearch
          placeholder="Search…"
          aria-label="Search emojis"
        />
      </div>
      <div scEmojiPickerViewport>
        <span scEmojiPickerLoading>
          <svg scSpinner siLoaderCircleIcon aria-label="Loading emojis"></svg>
        </span>
        <span scEmojiPickerEmpty>No emoji found.</span>
        <span scEmojiPickerError>Couldn't load the emojis.</span>
        <span scEmojiPickerAnnouncer></span>
        <div scEmojiPickerList aria-label="Emojis"></div>
      </div>
    </div>
  \`,
  host: { class: 'flex w-full flex-col items-center' },
  encapsulation: ViewEncapsulation.None,
})
export class CategoriesEmojiPickerDemo {
  /** Your recent emojis (keep them, e.g. in localStorage, to restore them). */
  private readonly recent = signal<ScEmoji[]>([
    { emoji: '👋', label: 'Waving hand' },
    { emoji: '🎉', label: 'Party popper' },
  ]);
}`;
}
