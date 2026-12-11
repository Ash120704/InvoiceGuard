import type { Invoice } from "./types";
import type { ApprovedInvoice } from "./ledger";
import type { Check } from "./validate";

import { toCents, parseInvoiceDate } from "./normalize";

export function normalizeIdentity(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

export function checkDuplicates(
  invoice: Invoice,
  hash: string,
  history: ApprovedInvoice[]
): Check[] {

  const vendor = normalizeIdentity(invoice.vendor);
  const invoiceNumber =
    normalizeIdentity(invoice.invoice_number);

  for (const record of history) {

    // Check 1: Exact same file

    if (hash && record.hash === hash) {
      return [{
        field: "duplicate",
        status: "fail",
        message: "This exact invoice file was already approved."
      }];
    }

    // Check 2: Same vendor and invoice number

    if (
      vendor &&
      invoiceNumber &&
      normalizeIdentity(record.invoice.vendor) === vendor &&
      normalizeIdentity(record.invoice.invoice_number)
        === invoiceNumber
    ) {
      return [{
        field: "duplicate",
        status: "fail",
        message: "This supplier and invoice number were already approved."
      }];
    }
  }

  // Check 3: Possible duplicate

  const amount = toCents(invoice.total);
  const date = parseInvoiceDate(invoice.invoice_date);

  for (const record of history) {

    if (
      vendor &&
      amount !== null &&
      date !== null &&
      normalizeIdentity(record.invoice.vendor) === vendor &&
      toCents(record.invoice.total) === amount &&
      parseInvoiceDate(record.invoice.invoice_date)?.iso
        === date.iso &&
      record.invoice.currency.toUpperCase()
        === invoice.currency.toUpperCase()
    ) {
      return [{
        field: "duplicate",
        status: "warning",
        message: "Another approved invoice has the same vendor, date and amount."
      }];
    }
  }

  return [{
    field: "duplicate",
    status: "pass",
    message: "No duplicate found in local approval history."
  }];
}   