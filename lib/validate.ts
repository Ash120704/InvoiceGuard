import type { Invoice } from "./types";
import { toCents } from "./normalize";
import { parseInvoiceDate } from "./dates";
import { checkDuplicates } from "./duplicates";
import type { ApprovedInvoice } from "./ledger";

export type Check = {
  field: string;
  status: "pass" | "warning" | "fail";
  message: string;
};

export function validateInvoice(
  invoice: Invoice,
  mimeType: string,
  hash: string = "",
  history: ApprovedInvoice[] = []
) {
  const checks: Check[] = [];

  function addCheck(
    field: string,
    status: Check["status"],
    message: string
  ) {
    checks.push({ field, status, message });
  }

  // 1. Required fields

  const requiredFields = [
    "vendor",
    "invoice_number",
    "invoice_date",
    "due_date",
    "currency",
    "subtotal",
    "tax",
    "total"
  ] as const;

  for (const field of requiredFields) {
    if (!invoice[field].trim()) {
      addCheck(field, "fail", "Required field is missing");
    }
  }

  // 2. Document verification

  if (invoice.document_kind !== "invoice") {
    addCheck(
      "document",
      "fail",
      "Document was not identified as an invoice"
    );
  }

  // 3. Line item calculations

  let calculatedSubtotal = 0;
  let validItems = invoice.items.length > 0;

  if (!validItems) {
    addCheck("items", "fail", "No line items found");
  }

  invoice.items.forEach((item, index) => {
    const quantity = Number(item.quantity);
    const price = toCents(item.unit_price);
    const amount = toCents(item.amount);

    if (
      !item.description ||
      !item.quantity.trim() ||
      !/^\d+(\.\d{1,3})?$/.test(item.quantity) ||
      !Number.isFinite(quantity) ||
      quantity < 0 ||
      price === null ||
      amount === null ||
      price < 0 ||
      amount < 0
    ) {
      validItems = false;

      addCheck(
        `items.${index + 1}`,
        "fail",
        "Invalid or incomplete line item"
      );

      return;
    }

    const expected = Math.round(quantity * price);

    if (!Number.isSafeInteger(expected)) {
      validItems = false;
      addCheck(
        `items.${index + 1}`,
        "fail",
        "Amount exceeds supported range"
      );
      return;
    }

    calculatedSubtotal += amount;

    if (Math.abs(expected - amount) > 1) {
      addCheck(
        `items.${index + 1}`,
        "fail",
        `Expected ${(expected / 100).toFixed(2)}
         but found ${(amount / 100).toFixed(2)}`
      );
    } else {
      addCheck(
        `items.${index + 1}`,
        "pass",
        "Quantity and unit price match line amount"
      );
    }
  });

  // 4. Convert monetary values

  const subtotal = toCents(invoice.subtotal);
  const tax = toCents(invoice.tax);
  const total = toCents(invoice.total);

  const discount = invoice.discount.trim()
    ? toCents(invoice.discount)
    : 0;

  const charges = invoice.other_charges.trim()
    ? toCents(invoice.other_charges)
    : 0;

  if (
    subtotal === null ||
    tax === null ||
    total === null ||
    discount === null ||
    charges === null ||
    subtotal < 0 ||
    tax < 0 ||
    total < 0 ||
    charges < 0
  ) {
    addCheck("amounts", "fail", "Invalid monetary values");
  } else {

    // 5. Subtotal verification

    if (validItems) {
      if (Math.abs(calculatedSubtotal - subtotal) > 1) {
        addCheck(
          "subtotal",
          "fail",
          "Line items do not add up to subtotal"
        );
      } else {
        addCheck(
          "subtotal",
          "pass",
          "Line items match subtotal"
        );
      }
    }

    // 6. Grand total verification

    const expectedTotal =
      subtotal + tax + charges - Math.abs(discount);

    if (Math.abs(expectedTotal - total) > 1) {
      addCheck(
        "total",
        "fail",
        `Expected ${(expectedTotal / 100).toFixed(2)}
         but found ${(total / 100).toFixed(2)}`
      );
    } else {
      addCheck(
        "total",
        "pass",
        "Grand total calculation is correct"
      );
    }
  }

  // 7. Date verification

  // 7. Date verification

const issued = parseInvoiceDate(invoice.invoice_date);
const due = parseInvoiceDate(invoice.due_date);

// Check both dates individually
for (const [field, date] of [
  ["invoice_date", issued],
  ["due_date", due]
] as const) {

  if (date.ambiguous) {

    addCheck(
      field,
      "fail",
      `Ambiguous date. Possible dates: 
       ${date.candidates.join(" or ")}.
       Confirm the correct date and enter YYYY-MM-DD.`
    );

  } else if (!date.iso) {

    addCheck(
      field,
      "fail",
      "Invalid or unsupported date. Check the original invoice."
    );

  } else {

    addCheck(
      field,
      "pass",
      `Valid date: ${date.iso}`
    );

  }
}

// Compare dates only when both are unambiguous
if (issued.iso && due.iso) {

  if (due.iso < issued.iso) {

    addCheck(
      "due_date",
      "fail",
      "Due date precedes invoice date"
    );

  } else {

    addCheck(
      "dates",
      "pass",
      "Date order is correct"
    );

  }
}

// Additional invoice date checks
if (issued.iso) {

  const today = Date.now();
  const invoiceTime = Date.parse(issued.iso);

  if (invoiceTime > today) {

    addCheck(
      "invoice_date",
      "warning",
      "Invoice is dated in the future"
    );

  }

  if (today - invoiceTime > 365 * 24 * 60 * 60 * 1000) {

    addCheck(
      "invoice_date",
      "warning",
      "Invoice is more than one year old"
    );

  }
}

  // 8. Currency verification

  if (
    !["GBP", "USD", "EUR", "INR", "£", "€", "₹"].includes(
      invoice.currency.toUpperCase()
    )
  ) {
    addCheck(
      "currency",
      "warning",
      "Currency is ambiguous or unsupported"
    );
  }

  // 9. Document readability

  if (invoice.legibility !== "clear") {
    addCheck(
      "document",
      "warning",
      "Document readability requires review"
    );
  }

  if (mimeType !== "application/pdf") {
    addCheck(
      "document",
      "warning",
      "Scanned image requires visual verification"
    );
  }
// Duplicate verification

checks.push(
  ...checkDuplicates(invoice, hash, history)
);
  // 10. Final verdict

  const hasFailures = checks.some(
    check => check.status === "fail"
  );

  const hasWarnings = checks.some(
    check => check.status === "warning"
  );

  let verdict = "Ready for clerk confirmation";

  if (hasFailures) {
    verdict = "Do not approve";
  } else if (hasWarnings) {
    verdict = "Needs a human look";
  }

  return {
    verdict,
    checks
  };
}