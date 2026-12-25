import { expect, test } from '@playwright/test';
// The player's formatter itself, as a unit (`player.formatTime()` gives it the
// user's locale and digits).
// eslint-disable-next-line @nx/enforce-module-boundaries
import { ɵmediaTimeFormat } from '../../../../packages/ui/src/lib/components/media-player/media-player-time-format';

/** A media's times, as the Media Player writes them. Plain logic: no page. */
const written = (locale: string, times: readonly number[]) =>
  times.map(ɵmediaTimeFormat(locale));

test('the minutes in one digit, unless hours come before them', () => {
  expect(written('en-US', [0, 5, 31, 65, 600, 3599])).toEqual([
    '0:00',
    '0:05',
    '0:31',
    '1:05',
    '10:00',
    '59:59',
  ]);
  expect(written('en-US', [3600, 3725, 36_000])).toEqual([
    '1:00:00',
    '1:02:05',
    '10:00:00',
  ]);
  // The seconds passed; nothing known yet, or before the start: none.
  expect(written('en-US', [65.9, NaN, -3])).toEqual(['1:05', '0:00', '0:00']);
});

test('as the locale writes it, in its digits', () => {
  expect(written('fr', [65, 3725])).toEqual(['1:05', '1:02:05']);
  expect(written('da', [65, 3725])).toEqual(['1.05', '1.02.05']);
  expect(written('ar-u-nu-arab', [65, 3725])).toEqual(['١:٠٥', '١:٠٢:٠٥']);
});

test('the same without Intl.DurationFormat, which not every server has', () => {
  const { DurationFormat } = Intl;
  Reflect.deleteProperty(Intl, 'DurationFormat');
  try {
    expect(written('en-US', [31, 65, 3725, NaN])).toEqual([
      '0:31',
      '1:05',
      '1:02:05',
      '0:00',
    ]);
    expect(written('ar-u-nu-arab', [65])).toEqual(['١:٠٥']);
  } finally {
    Object.assign(Intl, { DurationFormat });
  }
});
