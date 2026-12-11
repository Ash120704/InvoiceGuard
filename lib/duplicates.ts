import type { Invoice } from "./types";
import type { ApprovedInvoice } from "./ledger";
import type { Check } from "./validate";

import { toCents } from "./normalize";
import { parseInvoiceDate } from "./dates";

// Normalize vendor names and invoice numbers

export function normalizeIdentity(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

// Normalize visually similar invoice numbers

function normalizeSimilarNumber(value: string) {

  return normalizeIdentity(value)

    // Handle commonly confused characters
    .replace(/o/g, "0")
    .replace(/[il]/g, "1")

    // Remove unnecessary leading zeros
    .replace(/\d+/g, digits =>
      digits.replace(/^0+(?=\d)/, "")
    );
}

// Main duplicate detection function

export function checkDuplicates(
  invoice: Invoice,
  hash: string,
  history: ApprovedInvoice[]
): Check[] {

  const vendor = normalizeIdentity(invoice.vendor);

  const invoiceNumber =
    normalizeIdentity(invoice.invoice_number);

  // Check 1 and 2: Confirmed duplicates

  for (const record of history) {

    // Check 1: Exact same file

    if (hash && record.hash === hash) {

      return [{
        field: "duplicate",
        status: "fail",
        message:
          "This exact invoice file was already approved."
      }];
    }

    // Check 2: Same vendor and invoice number

    if (
      vendor &&
      invoiceNumber &&
      normalizeIdentity(record.invoice.vendor)
        === vendor &&
      normalizeIdentity(record.invoice.invoice_number)
        === invoiceNumber
    ) {

      return [{
        field: "duplicate",
        status: "fail",
        message:
          "This supplier and invoice number were already approved."
      }];
    }
  }

  // Check 3: Similar invoice numbers

  for (const record of history) {

    const previousVendor =
      normalizeIdentity(record.invoice.vendor);

    const previousNumber =
      normalizeIdentity(record.invoice.invoice_number);

    if (
      vendor &&
      invoiceNumber &&
      previousNumber &&
      previousVendor === vendor &&
      previousNumber !== invoiceNumber &&
      normalizeSimilarNumber(previousNumber)
        === normalizeSimilarNumber(invoiceNumber)
    ) {

      return [{
        field: "duplicate",
        status: "warning",
        message:
          `Possible duplicate: invoice number 
           ${invoice.invoice_number} resembles previously 
           approved invoice ${record.invoice.invoice_number}.`
      }];
    }
  }

  // Check 4: Same vendor, date, amount and currency

  const amount = toCents(invoice.total);

  const date = parseInvoiceDate(invoice.invoice_date);

  for (const record of history) {

    const previousDate =
      parseInvoiceDate(record.invoice.invoice_date);

    if (
      vendor &&
      amount !== null &&
      date.iso !== null &&
      previousDate.iso !== null &&
      normalizeIdentity(record.invoice.vendor)
        === vendor &&
      toCents(record.invoice.total) === amount &&
      previousDate.iso === date.iso &&
      record.invoice.currency.trim().toUpperCase()
        === invoice.currency.trim().toUpperCase()
    ) {

      return [{
        field: "duplicate",
        status: "warning",
        message:
          "Another approved invoice has the same vendor, date, amount and currency."
      }];
    }
  }

  // No duplicate detected

  return [{
    field: "duplicate",
    status: "pass",
    message:
      "No duplicate found in local approval history."
  }];
}