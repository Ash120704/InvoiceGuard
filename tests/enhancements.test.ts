import { describe, it, expect } from "vitest";
import { checkDuplicates } from "../lib/duplicates";
import { generateCSV } from "../lib/csv";
import type { Invoice } from "../lib/types";
import type { ApprovedInvoice } from "../lib/ledger";

// Fictional invoice

const invoice: Invoice = {
  vendor: "ABC Supplies",
  invoice_number: "INV-104",
  invoice_date: "2026-12-01",
  due_date: "2026-12-31",
  currency: "GBP",

  subtotal: "100",
  tax: "20",
  total: "120",
  discount: "",
  other_charges: "",
  tax_rate: "",

  document_kind: "invoice",
  legibility: "clear",

  items: [
    {
      description: "Office Supplies",
      quantity: "2",
      unit_price: "50",
      amount: "100"
    }
  ]
};

const history: ApprovedInvoice[] = [
  {
    hash: "original-hash",
    invoice,
    approvedAt: "2026-12-11T10:00:00Z"
  }
];

// Enhanced duplicate detection tests

describe("Enhanced Duplicate Detection", () => {

  it("blocks identical file hashes", () => {

    const result = checkDuplicates(
      invoice, "original-hash", history
    );

    expect(result[0].status).toBe("fail");
  });

  it("blocks same supplier and invoice number", () => {

    const result = checkDuplicates(
      invoice, "different-hash", history
    );

    expect(result[0].status).toBe("fail");
  });

  it("detects letter O and number 0 similarity", () => {

    const modified = {
      ...invoice,
      invoice_number: "INV-1O4",
      total: "180"
    };

    const result = checkDuplicates(
      modified, "new-hash", history
    );

    expect(result[0].status).toBe("warning");
  });

  it("detects different leading zeros", () => {

    const modified = {
      ...invoice,
      invoice_number: "INV-00104",
      total: "240"
    };

    const result = checkDuplicates(
      modified, "new-hash", history
    );

    expect(result[0].status).toBe("warning");
  });

  it("detects same vendor, date and amount", () => {

    const modified = {
      ...invoice,
      invoice_number: "INV-209",
      invoice_date: "1 December 2026"
    };

    const result = checkDuplicates(
      modified, "new-hash", history
    );

    expect(result[0].status).toBe("warning");
  });

  it("does not flag different suppliers", () => {

    const modified = {
      ...invoice,
      vendor: "XYZ Supplies"
    };

    const result = checkDuplicates(
      modified, "new-hash", history
    );

    expect(result[0].status).toBe("pass");
  });

  it("ignores ambiguous dates for date-based matching", () => {

    const modified = {
      ...invoice,
      invoice_number: "INV-900",
      invoice_date: "01/12/2026"
    };

    const result = checkDuplicates(
      modified, "new-hash", history
    );

    expect(result[0].status).toBe("pass");
  });

});

// CSV generation tests

describe("CSV Export", () => {

  it("includes CSV column headers", () => {

    const csv = generateCSV(history);

    expect(csv).toContain('"Vendor"');
    expect(csv).toContain('"Invoice Number"');
    expect(csv).toContain('"Grand Total"');
  });

  it("includes approved invoice details", () => {

    const csv = generateCSV(history);

    expect(csv).toContain('"ABC Supplies"');
    expect(csv).toContain('"INV-104"');
    expect(csv).toContain('"120"');
  });

  it("handles empty approval history", () => {

    const csv = generateCSV([]);

    expect(csv.split("\r\n")).toHaveLength(1);
    expect(csv).not.toContain("ABC Supplies");
  });

  it("escapes quotation marks correctly", () => {

    const modified = [{
      ...history[0],
      invoice: {
        ...invoice,
        vendor: 'ABC "Premium" Supplies'
      }
    }];

    const csv = generateCSV(modified);

    expect(csv).toContain(
      '"ABC ""Premium"" Supplies"'
    );
  });

  it("protects against spreadsheet formula injection", () => {

    const modified = [{
      ...history[0],
      invoice: {
        ...invoice,
        vendor: "=1+1"
      }
    }];

    const csv = generateCSV(modified);

    expect(csv).toContain(`"'=1+1"`);
  });

  it("normalizes dates during export", () => {

    const modified = [{
      ...history[0],
      invoice: {
        ...invoice,
        invoice_date: "1 December 2026"
      }
    }];

    const csv = generateCSV(modified);

    expect(csv).toContain('"2026-12-01"');
    expect(csv).not.toContain("1 December 2026");
  });

  it("exports all invoice line items", () => {

    const modified = [{
      ...history[0],
      invoice: {
        ...invoice,
        items: [
          ...invoice.items,
          {
            description: "Office Chair",
            quantity: "1",
            unit_price: "50",
            amount: "50"
          }
        ]
      }
    }];

    const csv = generateCSV(modified);

    expect(csv.split("\r\n")).toHaveLength(3);
    expect(csv).toContain('"Office Chair"');
  });

});