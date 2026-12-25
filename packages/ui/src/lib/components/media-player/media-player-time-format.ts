/**
 * How the player writes its times in a locale: "0:31", "1:05", "1:02:05".
 * The digital style only with hours: it gives the minutes two digits even
 * where nothing comes before them ("01:05"). Not every server has
 * `Intl.DurationFormat` — without it, the same in the locale's digits.
 */
export function ɵmediaTimeFormat(locale: string): (seconds: number) => string {
  const write = clock(locale);
  return (seconds) => {
    const total = Math.max(0, Math.floor(seconds || 0));
    return write(
      Math.floor(total / 3600),
      Math.floor((total % 3600) / 60),
      total % 60,
    );
  };
}

function clock(
  locale: string,
): (hours: number, minutes: number, seconds: number) => string {
  const { DurationFormat } = Intl as {
    DurationFormat?: typeof Intl.DurationFormat;
  };
  if (DurationFormat) {
    const long = new DurationFormat(locale, { style: 'digital' });
    const short = new DurationFormat(locale, {
      minutes: 'numeric',
      seconds: '2-digit',
    });
    return (hours, minutes, seconds) =>
      hours
        ? long.format({ hours, minutes, seconds })
        : short.format({ minutes, seconds });
  }
  const first = new Intl.NumberFormat(locale, { useGrouping: false });
  const next = new Intl.NumberFormat(locale, { minimumIntegerDigits: 2 });
  return (hours, minutes, seconds) =>
    (hours
      ? [first.format(hours), next.format(minutes), next.format(seconds)]
      : [first.format(minutes), next.format(seconds)]
    ).join(':');
}
