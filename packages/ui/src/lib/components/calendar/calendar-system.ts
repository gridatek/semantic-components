/**
 * The calendars a Calendar can count in, by the names `Intl` and Temporal
 * have for them: the Gregorian, the Hijri (`islamic-umalqura`, Saudi
 * Arabia's; `islamic-civil` and `islamic-tbla`, computed), the Persian…
 */
export type ScCalendarSystem = (typeof SYSTEMS)[number];

const SYSTEMS = [
  'gregory',
  'buddhist',
  'coptic',
  'ethiopic',
  'hebrew',
  'indian',
  'islamic-civil',
  'islamic-tbla',
  'islamic-umalqura',
  'persian',
  'roc',
] as const;

/** The calendar given, or the locale's own (Persian in `fa`, Buddhist in `th`), or the Gregorian. */
export function ɵresolveCalendarSystem(
  locale: string,
  given: ScCalendarSystem | undefined,
): ScCalendarSystem {
  if (given) return given;
  const own = new Intl.DateTimeFormat(locale).resolvedOptions().calendar;
  return SYSTEMS.find((system) => system === own) ?? 'gregory';
}
