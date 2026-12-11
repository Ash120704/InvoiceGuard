import type { Invoice } from "./types";

export type ApprovedInvoice = {
  hash: string;
  invoice: Invoice;
  approvedAt: string;
};

const STORAGE_KEY = "invoiceguard-approved";

export function getApprovedInvoices(): ApprovedInvoice[] {
  const stored = localStorage.getItem(STORAGE_KEY);

  if (!stored) {
    return [];
  }

  const records = JSON.parse(stored);

  if (!Array.isArray(records)) {
    throw new Error("Invalid approval history");
  }

  return records;
}

export function saveApprovedInvoices(
  invoices: ApprovedInvoice[]
) {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(invoices)
  );
}