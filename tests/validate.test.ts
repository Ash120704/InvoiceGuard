import { describe, it, expect } from "vitest";
import { validateInvoice } from "../lib/validate";
import type { Invoice } from "../lib/types";

// Fictional invoice used for testing
const validInvoice: Invoice = {
  vendor: "ABC Supplies",
  invoice_number: "INV-001",
  invoice_date: new Date().toISOString().slice(0, 10),
  due_date: new Date(
    Date.now() + 30 * 86400000
  ).toISOString().slice(0, 10),

  currency: "GBP",
  subtotal: "100",
  tax: "20",
  total: "120",
  discount: "",
  other_charges: "",
  tax_rate: "20",

  document_kind: "invoice",
  legibility: "clear",

  items: [
    {
      description: "Office Chairs",
      quantity: "2",
      unit_price: "50",
      amount: "100"
    }
  ]
};

describe("Invoice Verification", () => {

  it("accepts a valid invoice", () => {
    const result = validateInvoice(
      validInvoice,
      "application/pdf"
    );

    expect(result.verdict).toBe(
      "Ready for clerk confirmation"
    );
  });

  it("detects an incorrect grand total", () => {
    const invoice = {
      ...validInvoice,
      total: "150"
    };

    const result = validateInvoice(
      invoice,
      "application/pdf"
    );

    expect(result.verdict).toBe("Do not approve");
  });

  it("detects an incorrect subtotal", () => {
    const invoice = {
      ...validInvoice,
      subtotal: "200",
      total: "220"
    };

    const result = validateInvoice(
      invoice,
      "application/pdf"
    );

    expect(result.verdict).toBe("Do not approve");
  });

  it("detects incorrect line item amounts", () => {
    const invoice = {
      ...validInvoice,
      items: [
        {
          ...validInvoice.items[0],
          amount: "90"
        }
      ]
    };

    const result = validateInvoice(
      invoice,
      "application/pdf"
    );

    expect(result.verdict).toBe("Do not approve");
  });

  it("detects a missing vendor", () => {
    const invoice = {
      ...validInvoice,
      vendor: ""
    };

    const result = validateInvoice(
      invoice,
      "application/pdf"
    );

    expect(result.verdict).toBe("Do not approve");
  });

  it("rejects impossible dates", () => {
    const invoice = {
      ...validInvoice,
      invoice_date: "31/02/2025"
    };

    const result = validateInvoice(
      invoice,
      "application/pdf"
    );

    expect(result.verdict).toBe("Do not approve");
  });

  it("detects ambiguous dates", () => {
    const invoice = {
      ...validInvoice,
      invoice_date: "03/04/2025"
    };

    const result = validateInvoice(
      invoice,
      "application/pdf"
    );

    expect(result.verdict).toBe("Do not approve");
  });

  it("accepts different valid date formats", () => {
    const invoice = {
      ...validInvoice,
      invoice_date: "30.7.2025",
      due_date: "30 August 2025"
    };

    const result = validateInvoice(
      invoice,
      "application/pdf"
    );

    expect(result.verdict).not.toBe("Do not approve");
  });

  it("rejects due dates before invoice dates", () => {
    const invoice = {
      ...validInvoice,
      invoice_date: "2025-07-30",
      due_date: "2025-07-10"
    };

    const result = validateInvoice(
      invoice,
      "application/pdf"
    );

    expect(result.verdict).toBe("Do not approve");
  });

  it("detects duplicate invoices", () => {
    const history = [
      {
        hash: "sample-hash",
        invoice: validInvoice,
        approvedAt: new Date().toISOString()
      }
    ];

    const result = validateInvoice(
      validInvoice,
      "application/pdf",
      "sample-hash",
      history
    );

    expect(result.verdict).toBe("Do not approve");
  });

  it("requires human review for scanned invoices", () => {
    const result = validateInvoice(
      validInvoice,
      "image/png"
    );

    expect(result.verdict).toBe("Needs a human look");
  });

});