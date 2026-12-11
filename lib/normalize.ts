export function toCents(value: string): number | null {
  const cleaned = value
    .trim()
    .replace(/^[£$€₹]\s*/, "");

  if (
    !/^-?(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d{1,2})?$/.test(cleaned)
  ) {
    return null;
  }

  const negative = cleaned.startsWith("-");

  const [whole, fraction = ""] = cleaned
    .replace(/,/g, "")
    .replace(/^-/, "")
    .split(".");

  const cents =
    Number(whole) * 100 +
    Number(fraction.padEnd(2, "0"));

  if (!Number.isSafeInteger(cents)) {
    return null;
  }

  return negative ? -cents : cents;
}

export function parseInvoiceDate(value: string) {

  value = value.trim();

  let year: number;
  let month: number;
  let day: number;
  let ambiguous = false;

  const months = [
    "january", "february", "march",
    "april", "may", "june",
    "july", "august", "september",
    "october", "november", "december"
  ];

  const iso =
    /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);

  const numeric =
    /^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/.exec(value);

  const named =
    /^(\d{1,2})\s+([a-zA-Z]+)\s+(\d{4})$/.exec(value);

  if (iso) {

    [, year, month, day] = iso.map(Number);

  } else if (numeric) {

    [, day, month, year] = numeric.map(Number);

    ambiguous =
      day <= 12 && month <= 12 && day !== month;

  } else if (named) {

    day = Number(named[1]);
    year = Number(named[3]);

    const monthName = named[2].toLowerCase();

    month = months.findIndex(
      m => m === monthName ||
           m.slice(0, 3) === monthName
    ) + 1;

    if (month === 0) {
      return null;
    }

  } else {
    return null;
  }

  if (year < 1900 || year > 2100) {
    return null;
  }

  const date = new Date(
    Date.UTC(year, month - 1, day)
  );

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }

  return {
    iso: date.toISOString().slice(0, 10),
    ambiguous
  };
}
    