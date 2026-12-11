export type Item = {
  description: string;
  quantity: string;
  unit_price: string;
  amount: string;
};

export type Invoice = {
  vendor: string;
  invoice_number: string;
  invoice_date: string;
  due_date: string;
  currency: string;
  subtotal: string;
  tax: string;
  total: string;
  discount: string;
  other_charges: string;
  tax_rate: string;
  document_kind: string;
  legibility: string;
  items: Item[];
};