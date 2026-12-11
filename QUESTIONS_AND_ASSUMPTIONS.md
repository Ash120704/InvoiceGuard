
# InvoiceGuard — Questions & Assumptions

The original problem involves a city council receiving hundreds of supplier invoices every week. Manual data entry introduces financial errors, including duplicate payments.

The following questions would be discussed with the council before developing a production-ready solution. Where answers were unavailable, reasonable assumptions were made to continue developing the prototype.

## 1. Data Protection and Privacy

| Question | Why It Matters | Assumption |
|---|---|---|
| Can invoices be processed by an external AI provider? | Invoices may contain confidential financial and supplier information. | Only fictional invoices are permitted in the prototype. |
| Is there an approved AI service provider? | Provider selection affects privacy, security and operating costs. | Google Gemini is used for demonstration purposes. |
| Where should invoice data be stored? | Financial information requires secure storage and controlled access. | Original documents are not intentionally retained by the application server. |
| How long should approval records be retained? | Retention policies affect accountability and audit requirements. | Approval history is maintained in browser LocalStorage. |

## 2. Duplicate Payment Prevention

| Question | Why It Matters | Assumption |
|---|---|---|
| How did the previous duplicate payment occur? | Different causes require different detection mechanisms. | Both identical files and repeated invoice identities must be checked. |
| Can the application access historical payment records? | Duplicate detection depends on reliable historical information. | Only invoices approved within the current browser are available for comparison. |
| Are invoice numbers unique for each supplier? | Different suppliers may use identical invoice numbers. | Supplier name and invoice number together identify an invoice. |
| Can invoice numbers contain visually similar characters? | AI may confuse characters such as O and 0 or I and 1. | Similar invoice identifiers should generate potential duplicate warnings. |
| Can suppliers use different leading zeros in invoice numbers? | Different representations may refer to the same invoice. | Such similarities should be investigated before approval. |
| Can an invoice be submitted again with a different invoice number? | Comparing invoice numbers alone may miss potential duplicates. | Matching supplier, date and amount should generate a warning for human investigation. |
| Can multiple clerks approve invoices simultaneously? | Independent browser storage cannot reliably prevent concurrent approvals. | The prototype assumes a single clerk operating within the same browser. |

## 3. Invoice Formats and Extraction

| Question | Why It Matters | Assumption |
|---|---|---|
| What document formats are received? | Document formats influence extraction methods. | PDF, PNG, JPEG and WebP are supported. |
| Are invoice templates standardized? | Different layouts increase extraction complexity. | Suppliers may use different invoice designs and layouts. |
| Which date formats are accepted? | Incorrect date interpretation may affect payment deadlines. | Common numeric and English month-name formats are supported. |
| How should ambiguous dates be handled? | Dates such as 03/04/2026 can have multiple interpretations. | Approval is blocked until the clerk explicitly corrects the date. |
| Which currencies are accepted? | Currency differences influence monetary interpretation. | Common currencies are recognized, but currency conversion is outside scope. |
| Are damaged or low-quality scans received? | Poor document quality may lead to extraction errors. | Difficult documents require human review. |
| Are statements and credit notes received alongside invoices? | Non-invoice documents should not automatically be approved for payment. | Documents not identified as invoices are blocked from approval. |

## 4. Financial Verification

| Question | Why It Matters | Assumption |
|---|---|---|
| What rounding tolerance is acceptable? | Minor rounding differences should be distinguished from significant financial errors. | A tolerance of one minor currency unit is permitted for supported calculations. |
| Are discounts and additional charges permitted? | These values affect the calculated invoice total. | Both are included in the grand total verification formula. |
| Should the application independently verify invoice calculations? | AI extraction may reproduce incorrect values or introduce extraction errors. | Deterministic TypeScript rules verify line items, subtotals and grand totals. |
| Is purchase order matching required? | A mathematically correct invoice may still be unauthorized. | Purchase order matching is outside the prototype's scope. |
| Is a verified supplier database available? | Extracted supplier names do not establish supplier authenticity. | Supplier information is extracted but not independently authenticated. |

## 5. Human Approval and Accountability

| Question | Why It Matters | Assumption |
|---|---|---|
| Who has permission to approve invoices? | Financial approval requires organizational accountability. | A human clerk must explicitly confirm the invoice. |
| Are multiple approval levels required? | Certain invoices may require additional authorization. | Multiple approval levels are outside the prototype's scope. |
| What happens when AI extracts incorrect information? | Incorrect extracted values could affect payment decisions. | Clerks can edit extracted fields and receive updated verification results. |
| Can critical validation failures be overridden? | Overrides could allow incorrect invoices to be approved. | Approval remains blocked until critical failures are resolved. |
| How should potential duplicate warnings be handled? | Similar invoices are not necessarily identical invoices. | The clerk must investigate warnings before confirming approval. |
| Should the identity of each approving clerk be recorded? | User identification is important for accountability. | Authentication is not implemented in the prototype. |

## 6. Payment Workflow and Data Export

| Question | Why It Matters | Assumption |
|---|---|---|
| Which accounting or payment system does the council use? | Integration requirements depend on the existing software. | No direct payment system integration is available. |
| How should approved invoice information be transferred? | Manual re-entry introduces additional opportunities for typing errors. | CSV export of approved invoice information is the intended transfer mechanism. |
| Should unapproved invoices be exported as payment-ready records? | Exporting unverified information could undermine approval safeguards. | The export feature should include approved invoices only. |
| Does the payment system accept CSV imports? | Different systems may require specific formats and field mappings. | A standard CSV format is proposed. System-specific mapping requires confirmation from the council. |

## 7. Operational Requirements

| Question | Why It Matters | Assumption |
|---|---|---|
| How many invoices must be processed daily? | Processing volume affects infrastructure and AI usage limits. | The prototype processes one invoice at a time. |
| What is the maximum acceptable processing time? | Extraction delays can affect accounts team productivity. | Interactive processing is sufficient for the demonstration. |
| What happens when the AI service is unavailable? | Financial operations should not rely entirely on AI availability. | The application displays an error, and clerks can return to manual processing. |
| Are there specific accessibility requirements? | The application should be usable by different members of the accounts team. | Visible field labels and text-based verification messages are provided. Formal accessibility testing is outside scope. |

## 8. Testing Assumptions

| Question | Why It Matters | Assumption |
|---|---|---|
| Can representative historical invoices be provided? | Realistic documents would improve evaluation coverage. | Fictional invoices are used to avoid exposing confidential information. |
| Which errors should prevent approval? | Expected behavior must reflect council policies. | Critical arithmetic errors, missing required fields, invalid dates and confirmed duplicates block approval. |
| How should uncertain results be handled? | Not every unusual invoice is necessarily incorrect. | Potential issues generate warnings requiring human review. |
| How should extraction accuracy be evaluated? | AI output must be assessed independently. | Extracted information is compared with original documents and known ground-truth values. |

## 9. Deliberate Scope Decisions

InvoiceGuard is designed as a small, understandable proof of concept rather than a complete financial management system.

The following decisions define its scope:

- AI is responsible for extracting invoice information.
- Deterministic software independently verifies extracted information.
- Human confirmation is mandatory before approval.
- Confirmed duplicate invoices are blocked.
- Potential duplicates require human investigation.
- CSV export is intended to reduce manual data re-entry.
- Approval does not initiate actual payment.
- Supplier authenticity is not independently verified.
- Statutory tax-rate verification is outside scope.
- Real financial documents are not permitted in the demonstration.
- Centralized storage and authentication are required before production deployment.

## 10. Requirements for Production Deployment

Before InvoiceGuard could be used within a real council environment, the following requirements would need to be addressed:

- Approved AI provider and data protection policies.
- Centralized and secure approval history.
- Role-based authentication and authorization.
- Reliable prevention of concurrent duplicate approvals.
- Authenticated and tamper-resistant audit records.
- Integration with historical payment records.
- Supplier identity verification.
- Purchase order matching.
- Accounting system integration.
- Larger and more diverse document testing datasets.

The prototype demonstrates the technical feasibility of combining AI extraction, deterministic verification and human decision-making without delegating financial approval authority to AI.
