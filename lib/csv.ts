import type { ApprovedInvoice } from "./ledger";
import { parseInvoiceDate } from "./dates";

// Safely format a value for CSV
function escapeCSV(value: string) {

  // Prevent spreadsheet formula injection
  if (/^[\s]*[=+\-@]|^[\t\r\n]/.test(value)) {
    value = "'" + value;
  }

  return `"${value.replace(/"/g, '""')}"`;
}

// Normalize dates for export when possible
function formatDate(value: string) {
  return parseInvoiceDate(value).iso ?? value;
}

// Convert approved invoices into CSV
export function generateCSV(
  history: ApprovedInvoice[]
): string {

  const headers = [
    "Vendor",
    "Invoice Number",
    "Invoice Date",
    "Due Date",
    "Currency",
    "Description",
    "Quantity",
    "Unit Price",
    "Line Amount",
    "Subtotal",
    "Tax",
    "Discount",
    "Other Charges",
    "Grand Total",
    "Approved At"
  ];

  const rows: string[][] = [headers];

  for (const record of history) {

    const invoice = record.invoice;

    for (const item of invoice.items) {

      rows.push([
        invoice.vendor,
        invoice.invoice_number,
        formatDate(invoice.invoice_date),
        formatDate(invoice.due_date),
        invoice.currency,
        item.description,
        item.quantity,
        item.unit_price,
        item.amount,
        invoice.subtotal,
        invoice.tax,
        invoice.discount,
        invoice.other_charges,
        invoice.total,
        record.approvedAt
      ]);

    }
  }

  return rows
    .map(row => row.map(escapeCSV).join(","))
    .join("\r\n");
}