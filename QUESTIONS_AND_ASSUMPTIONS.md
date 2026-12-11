
# InvoiceGuard — Questions & Assumptions

The following questions would be discussed with the council before developing a production-ready invoice verification system. Where requirements were unavailable, assumptions were made to continue developing the prototype.

## 1. Data Protection and Privacy

| Question | Why It Matters | Assumption |
|---|---|---|
| Can invoices be processed by an external AI provider? | Invoices may contain confidential supplier and financial information. | Only fictional invoices are permitted in the prototype. |
| Is there an approved AI provider? | Provider selection affects security, privacy and operating costs. | Google Gemini was selected for the demonstration. |
| Where should invoice data be stored? | Financial records require controlled access and retention. | Original documents are not intentionally retained by the application server. |
| How long should approval records be retained? | Retention policies affect accountability and audit requirements. | Approval history is stored in the current browser for demonstration purposes. |

## 2. Duplicate Payment Prevention

| Question | Why It Matters | Assumption |
|---|---|---|
| How did the previous duplicate payment occur? | Different causes require different detection mechanisms. | Both repeated file uploads and repeated invoice identities are considered. |
| Can the application access historical payment records? | Detecting duplicates requires reliable historical information. | No access to the existing payment system is available. |
| Are invoice numbers unique for each supplier? | Different suppliers may use identical invoice numbers. | Supplier name and invoice number together identify an invoice. |
| Could multiple clerks approve the same invoice simultaneously? | Browser-based storage cannot reliably prevent concurrent approvals across users. | The prototype assumes a single clerk using the same browser. |

## 3. Invoice Formats and Extraction

| Question | Why It Matters | Assumption |
|---|---|---|
| What document formats are received? | Extraction methods depend on document type and quality. | PDF, PNG, JPEG and WebP are supported. |
| Are supplier invoice templates standardized? | Different layouts increase extraction complexity. | Suppliers may use different invoice layouts. |
| Which date formats are accepted? | Incorrect date interpretation can affect payment deadlines. | Common numeric and English month-name formats are supported. Ambiguous dates require manual correction. |
| Which currencies are accepted? | Currency conventions affect monetary interpretation. | Common currencies are recognized. Currency conversion is outside the prototype's scope. |
| Are handwritten and damaged documents received? | Poor document quality may result in incorrect extraction. | Uncertain or difficult documents require human review. |
| Are credit notes and statements received? | These documents must not automatically be treated as payable invoices. | Documents not identified as invoices are blocked from approval. |

## 4. Financial Verification

| Question | Why It Matters | Assumption |
|---|---|---|
| What rounding tolerance is acceptable? | Small rounding differences should be distinguished from significant errors. | A tolerance of one minor currency unit is used for supported arithmetic checks. |
| Are discounts and additional charges permitted? | These values affect the grand total calculation. | Both are included in the verification formula. |
| Can invoices contain multiple tax rates? | A single tax-rate assumption may create false validation failures. | Complex tax rules require human verification. |
| Is purchase order matching required? | A mathematically correct invoice may still be unauthorized. | Purchase order matching is outside the current scope. |
| Is an authoritative supplier database available? | Supplier identity and payment eligibility cannot be established from invoice text alone. | Supplier information is extracted but not independently authenticated. |

## 5. Human Approval and Accountability

| Question | Why It Matters | Assumption |
|---|---|---|
| Who is authorized to approve invoices? | Approval authority is an organizational responsibility. | A human clerk must explicitly confirm the invoice. |
| Are multiple approval levels required? | High-value invoices may require additional authorization. | Multiple approval levels are outside the prototype's scope. |
| What happens when AI extracts incorrect information? | AI extraction cannot guarantee complete accuracy. | Clerks can edit fields, after which the application automatically revalidates the invoice. |
| Can critical validation failures be overridden? | Overrides could allow incorrect invoices to be approved. | Critical failures block approval until resolved. |
| Should approvals record the identity of each clerk? | User identity is necessary for meaningful accountability. | Authentication is not implemented in the demonstration. |

## 6. Operational Requirements

| Question | Why It Matters | Assumption |
|---|---|---|
| What accounting or payment system is currently used? | Integration could eliminate manual re-entry. | No payment system integration is available. |
| How many invoices must be processed daily? | Processing volume affects infrastructure and AI API usage. | The prototype processes one invoice at a time. |
| What happens if the AI service is unavailable? | AI availability should not prevent essential finance operations. | The application displays an error and staff can return to manual processing. |
| Are accessibility requirements specified? | All clerks should be able to use the application effectively. | Clear field labels and text-based verification messages are provided. Formal accessibility testing is outside scope. |

## 7. Deliberate Scope Decisions

The prototype deliberately separates AI extraction from financial decision-making.

- AI does not independently approve invoices.
- Deterministic software checks extracted information.
- Human confirmation is mandatory.
- Approval does not initiate actual payment.
- Supplier authenticity is not independently established.
- Real financial documents are not permitted in the demonstration.
- A centralized database and authentication are required for production deployment.

## 8. Production Readiness

Before deploying InvoiceGuard within a real council environment, the outstanding requirements should be clarified.

Priority improvements would include secure centralized storage, role-based access control, authenticated audit records, historical payment integration, supplier verification and broader document testing.
