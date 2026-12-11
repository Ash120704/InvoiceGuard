const months = [
  "january", "february", "march", "april",
  "may", "june", "july", "august",
  "september", "october", "november", "december"
];

// Convert month names into numbers
function monthNumber(word: string): number {
  const name = word.toLowerCase();

  return months.findIndex(m =>
    m === name ||
    m.slice(0, 3) === name ||
    (m === "september" && name === "sept")
  ) + 1;
}

// Check whether a calendar date actually exists
function validDate(
  y: number,
  m: number,
  d: number
): string | null {

  if (
    y < 1900 || y > 2100 ||
    m < 1 || m > 12 ||
    d < 1 || d > 31
  ) {
    return null;
  }

  const date = new Date(Date.UTC(y, m - 1, d));

  if (
    date.getUTCFullYear() !== y ||
    date.getUTCMonth() !== m - 1 ||
    date.getUTCDate() !== d
  ) {
    return null;
  }

  return date.toISOString().slice(0, 10);
}

// Understand multiple invoice date formats
export function parseInvoiceDate(raw: string) {

  const value = raw.normalize("NFKC")
    .trim()
    .toLowerCase()
    .replace(/[–—−]/g, "-")
    .replace(/(\d)(st|nd|rd|th)\b/g, "$1")
    .replace(/,/g, " ")
    .replace(/\s+/g, " ");

  const candidates = new Set<string>();

  function add(y: number, m: number, d: number) {
    const iso = validDate(y, m, d);

    if (iso) candidates.add(iso);
  }

  // Year-month-day
  const ymd = value.match(
    /^(\d{4})[.\/ -](\d{1,2})[.\/ -](\d{1,2})$/
  );

  // Numeric day/month/year or month/day/year
  const numeric = value.match(
    /^(\d{1,2})[.\/ -](\d{1,2})[.\/ -](\d{4})$/
  );

  // Day followed by month name
  const dmy = value.match(
    /^(\d{1,2})[.\/ -]+([a-z]+)[.\/ -]+(\d{4})$/
  );

  // Month name followed by day
  const mdy = value.match(
    /^([a-z]+)[.\/ -]+(\d{1,2})[.\/ -]+(\d{4})$/
  );

  // Year followed by month name
  const namedYmd = value.match(
    /^(\d{4})[.\/ -]+([a-z]+)[.\/ -]+(\d{1,2})$/
  );

  // Compact date, such as 20250730
  const compact = value.match(
    /^(\d{4})(\d{2})(\d{2})$/
  );

  if (ymd) {

    add(+ymd[1], +ymd[2], +ymd[3]);

  } else if (numeric) {

    add(+numeric[3], +numeric[2], +numeric[1]);
    add(+numeric[3], +numeric[1], +numeric[2]);

  } else if (dmy) {

    add(+dmy[3], monthNumber(dmy[2]), +dmy[1]);

  } else if (mdy) {

    add(+mdy[3], monthNumber(mdy[1]), +mdy[2]);

  } else if (namedYmd) {

    add(+namedYmd[1], monthNumber(namedYmd[2]), +namedYmd[3]);

  } else if (compact) {

    add(+compact[1], +compact[2], +compact[3]);

  }

  const dates = [...candidates];

  return {
    iso: dates.length === 1 ? dates[0] : null,
    ambiguous: dates.length > 1,
    candidates: dates
  };
}