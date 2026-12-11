import type { Invoice, Item } from "./types";

export function cleanInvoice(input: unknown): Invoice {

  const data =
    input && typeof input === "object"
      ? input as Record<string, unknown>
      : {};

  function cleanText(value: unknown): string {
    if (typeof value === "string") {
      return value.trim();
    }

    return "";
  }

  const items: Item[] = Array.isArray(data.items)
    ? data.items.map((item) => {
        const row =
          item && typeof item === "object" ? item : {};

        return {
          description: cleanText(row.description),
          quantity: cleanText(row.quantity),
          unit_price: cleanText(row.unit_price),
          amount: cleanText(row.amount)
        };
      })
    : [];

  return {
    vendor: cleanText(data.vendor),
    invoice_number: cleanText(data.invoice_number),
    invoice_date: cleanText(data.invoice_date),
    due_date: cleanText(data.due_date),
    currency: cleanText(data.currency),
    subtotal: cleanText(data.subtotal),
    tax: cleanText(data.tax),
    total: cleanText(data.total),
    discount: cleanText(data.discount),
    other_charges: cleanText(data.other_charges),
    tax_rate: cleanText(data.tax_rate),
    document_kind: cleanText(data.document_kind).toLowerCase(),
    legibility: cleanText(data.legibility).toLowerCase(),
    items: items
  };
}