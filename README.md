# InvoiceGuard

### AI-Assisted Invoice Extraction and Deterministic Verification

**[Live demo](https://invoice-guard-girwwph74-ash-0745.vercel.app/)** | [Verification log](VERIFICATION_LOG.md) | [Questions & assumptions](QUESTIONS_AND_ASSUMPTIONS.md) | [AI usage](AI_USAGE.md)

## 1. Problem Statement

A city council's accounts team receives hundreds of supplier invoices every week in the form of PDF documents and scanned images.

Manually entering invoice information into payment systems is time-consuming and prone to human errors. Incorrect invoice amounts, missing information and duplicate submissions can result in financial discrepancies and repeated payments.

InvoiceGuard is a web-based prototype designed to assist accounts clerks by extracting invoice information, independently verifying the extracted data and identifying invoices that require human attention.

## 2. Proposed Solution

InvoiceGuard combines AI-powered document extraction with traditional rule-based software engineering.

Instead of relying entirely on AI, the application separates invoice processing into three responsibilities:

- Artificial Intelligence extracts information from invoices.
- Deterministic software verifies the extracted information.
- A human clerk reviews and approves the invoice.

Approved information can be exported as CSV to reduce manual data re-entry. The application does not automatically initiate payments.

## 3. Key Features

| Feature | Description |
|---|---|
| Invoice Upload | Supports PDF, PNG, JPEG and WebP documents |
| AI Extraction | Uses Google Gemini to extract structured invoice information |
| Document Preview | Displays the original invoice alongside extracted information |
| Editable Fields | Allows clerks to correct incorrectly extracted values |
| Automatic Revalidation | Recalculates verification results whenever extracted information is modified |
| Arithmetic Verification | Independently checks line items, subtotals and grand totals |
| Date Normalization | Supports multiple common date formats and detects ambiguous dates |
| Duplicate Detection | Blocks identical files and repeated supplier/invoice identities; warns about similar identifiers and matching supplier/date/amount/currency |
| Human Approval | Requires explicit human confirmation before recording approval |
| Approval History | Maintains previously approved invoice records locally |
| CSV Export | Downloads approved invoice data, including line items and approval timestamps |
| Spreadsheet Safety | Escapes CSV fields and mitigates formula injection |
| Automated Testing | Uses Vitest to verify deterministic application logic |

## 4. Technology Stack

| Technology | Purpose |
|---|---|
| Next.js | Full-stack web application framework |
| React | Interactive user interface |
| TypeScript | Type-safe application and verification logic |
| Google Gemini API | AI-based document understanding and extraction |
| Node.js | Server-side execution |
| SHA-256 | File fingerprinting for duplicate detection |
| LocalStorage | Browser-based approval history |
| CSS | User interface styling |
| Vitest | Automated unit testing |
| Git and GitHub | Version control and source code management |
| Vercel | Application hosting |

## 5. System Architecture

The application uses a hybrid architecture that separates probabilistic AI extraction from deterministic verification.

```mermaid
flowchart TD
    A[Upload Invoice] --> B[Server-side File Validation]
    B --> C[Gemini AI Extraction]
    C --> D[Structured Invoice Data]
    D --> E[Editable Invoice Fields]
    E --> F[Deterministic Verification]
    F --> G[Duplicate Detection]
    G --> H{Verification Result}
    H -->|Critical Failure| I[Block Approval]
    H -->|Warnings or Valid| J[Human Review]
    J -->|Correction Required| E
    J -->|Confirmed| K[Record Approval]
    K --> L[Local Approval History]
    L --> G
    L --> M[Download Approved CSV]
```

### AI Extraction Layer

Google Gemini receives the uploaded document and extracts structured invoice information, including:

- Supplier name
- Invoice number
- Invoice date
- Due date
- Currency
- Line item descriptions
- Quantities
- Unit prices
- Line item amounts
- Subtotal
- Tax
- Discounts
- Additional charges
- Grand total

AI is responsible for reading the document, not deciding whether the invoice should be approved.

### Deterministic Verification Layer

The extracted information is processed using independent TypeScript validation rules.

These rules do not require additional AI API calls.

### Human Review Layer

The clerk can compare extracted information with the original document, correct mistakes and review verification results.

Approval requires explicit human confirmation. Editing a field resets that confirmation, and the verification checks run again before approval.

## 6. Verification Logic

### Required Field Validation

The application checks whether essential invoice fields are present.

Missing mandatory information results in a failed verification.

### Line Item Verification

Each line item is independently checked using:

Expected Line Amount = Quantity × Unit Price

The calculated amount is compared against the extracted line item amount.

### Subtotal Verification

Expected Subtotal = Sum of Line Item Amounts

The application checks whether the calculated subtotal matches the invoice subtotal.

### Grand Total Verification

Expected Total = Subtotal + Tax + Additional Charges - Discount

The calculated grand total is compared against the extracted grand total.

Monetary values are converted into integer minor units to reduce floating-point calculation errors. A tolerance of one minor currency unit is permitted for supported arithmetic checks.

The application verifies arithmetic consistency but does not independently establish whether the applicable tax rate is legally correct.

### Date Verification

The date normalization module supports multiple common date formats.

| Input Format | Normalized Format |
|---|---|
| 30/07/2025 | 2025-07-30 |
| 07/30/2025 | 2025-07-30 |
| 30.7.2025 | 2025-07-30 |
| 30 July 2025 | 2025-07-30 |
| July 30, 2025 | 2025-07-30 |
| 30-Jul-2025 | 2025-07-30 |
| 20250730 | 2025-07-30 |

The application also checks for:

- Impossible calendar dates.
- Invalid leap-year dates.
- Ambiguous day and month ordering.
- Due dates preceding invoice dates.
- Future invoice dates.
- Invoice dates more than one year old.

Ambiguous dates require manual correction rather than automatically assuming a date convention.

Dates are normalized internally for validation.

### Duplicate Detection

InvoiceGuard compares each invoice with the available local approval history using four deterministic checks.

| Check | Example | Outcome |
|---|---|---|
| Exact file fingerprint (SHA-256) | Previously approved PDF uploaded again | Block |
| Same normalized supplier and invoice number | The same invoice saved as a different PDF | Block |
| Similar invoice identifiers | INV-104 vs INV-1O4, or INV-104 vs INV-00104 | Warning |
| Same supplier, unambiguous invoice date, amount and currency | A different invoice number with the same payment details | Warning |

The similarity check normalizes commonly confused characters (O/0, I/1 and L/1) and leading zeros for comparison only. It does not modify the actual invoice number. Date-based matching uses ISO-normalized dates and skips ambiguous or invalid dates. Confirmed matches are checked before heuristic matches.

Potential duplicates may represent legitimate purchases, so they require human investigation rather than automatic rejection. Exact matching and similarity checks are limited to records in the current browser; they cannot guarantee council-wide duplicate prevention.

### CSV Export

The clerk can download a CSV from Approval History. It includes supplier name, invoice number, dates, currency, line-item details, monetary values and approval timestamps. Only approved records are included.

- Each row represents one line item. Invoice-level totals repeat across line items and must not be summed as separate payments.
- Unambiguous dates are normalized to ISO format. Older records with unsupported dates retain their stored value.
- CSV values are quoted and embedded quotation marks are escaped. Formula-like text is prefixed to reduce spreadsheet formula-injection risk; spreadsheet behavior can vary.
- Export takes place in the browser and does not require another AI API call.

The CSV is a generic transfer format, not a payment instruction or a validated import mapping for any particular accounting system.

## 7. Verification Outcomes

| Outcome | Meaning | Approval |
|---|---|---|
| Ready for clerk confirmation | No critical validation failures or warnings | Allowed after human confirmation |
| Needs a human look | Information requires additional human attention | Allowed only after reviewing warnings and confirming |
| Do not approve | One or more critical validation checks failed | Blocked |

A successful verification indicates that the supported checks have passed. It does not guarantee that the supplier or invoice is authentic.

## 8. Design Decisions

### Why combine AI and traditional programming?

AI is useful for understanding documents with varying layouts and structures. However, AI-generated information may be incomplete or incorrect.

Traditional software is better suited to predictable operations such as mathematical calculations, required-field validation and duplicate comparison.

Separating these responsibilities makes verification more understandable, predictable and testable.

### Why implement human confirmation?

Financial approvals require accountability.

The prototype prevents AI from making independent approval decisions and allows corrections before an approval is recorded.

### Why use LocalStorage?

Browser-based storage was selected to keep the prototype lightweight and demonstrate duplicate detection without requiring external database infrastructure.

A production implementation would require centralized, persistent storage shared across authorized users.

### Why use integer monetary calculations?

Floating-point numbers can introduce precision errors.

Converting monetary amounts into integer minor units reduces these errors when comparing invoice amounts.

### Why use heuristic warnings and CSV export?

Near matches may reveal OCR mistakes or resubmitted invoices, but they can also be legitimate. Warnings balance duplicate-payment prevention against unnecessary rejection. CSV export reduces the need to retype approved data without assuming the council uses a specific accounting system.

## 9. Project Structure

```text
invoiceguard-web/
├── app/
│   ├── api/
│   │   └── extract/
│   │       └── route.ts
│   ├── page.tsx
│   ├── layout.tsx
│   └── globals.css
├── lib/
│   ├── types.ts
│   ├── prompt.ts
│   ├── extract.ts
│   ├── coerce.ts
│   ├── normalize.ts
│   ├── dates.ts
│   ├── validate.ts
│   ├── duplicates.ts
│   ├── ledger.ts
│   └── csv.ts
├── tests/
│   ├── validate.test.ts
│   └── enhancements.test.ts
├── test-invoices/
├── docs/
├── ground-truth.json
├── .env.example
├── QUESTIONS_AND_ASSUMPTIONS.md
├── VERIFICATION_LOG.md
├── AI_USAGE.md
├── README.md
└── package.json
```

### Module Responsibilities

| Module | Responsibility |
|---|---|
| types.ts | Defines invoice data structures |
| prompt.ts | Defines AI extraction instructions |
| extract.ts | Communicates with the Gemini API |
| coerce.ts | Converts extracted responses into the expected data structure |
| normalize.ts | Normalizes monetary values and other inputs |
| dates.ts | Parses and validates invoice dates |
| validate.ts | Performs deterministic verification |
| duplicates.ts | Performs exact and heuristic duplicate checks |
| ledger.ts | Manages local approval history |
| csv.ts | Generates CSV from approved records, normalizes dates and escapes fields |
| route.ts | Handles server-side document extraction requests |
| page.tsx | Manages user interaction and displays verification results |
| validate.test.ts | Contains automated verification and approval-verdict tests |
| enhancements.test.ts | Tests enhanced duplicate detection and CSV generation |

## 10. Local Installation

### Prerequisites

- Node.js
- npm
- Google Gemini API key
- Git

### Clone the repository

Clone this repository using its GitHub URL and navigate into the project directory.

### Install dependencies

```bash
npm ci
```

### Configure environment variables

Create a file named `.env.local` in the project root.

```env
GEMINI_API_KEY=your_api_key_here
# Optional: override the default Gemini model in lib/extract.ts
# GEMINI_MODEL=gemini-3.5-flash-lite
```

A Gemini API key can be obtained from Google AI Studio.

The API key must remain server-side and must never be committed to GitHub.

### Start the development server

```bash
npm run dev
```

Open the following address in a browser:

http://localhost:3000

For Windows PowerShell environments with script execution restrictions, use `npm.cmd` instead of `npm`.

## 11. Application Workflow

1. Upload a fictional invoice.
2. Confirm consent for AI processing.
3. Select Extract Invoice.
4. Review the original document and extracted information.
5. Correct any incorrectly extracted fields.
6. Review deterministic verification results.
7. Resolve critical validation failures.
8. Confirm human review.
9. Record the invoice approval.
10. Check approval history for previously approved invoices.
11. Download approved invoice records as CSV when needed.

## 12. Testing and Verification

InvoiceGuard was tested using automated unit tests and fictional invoice documents.

### Automated Testing

Run the following command:

```bash
npx vitest run
```

Windows PowerShell alternative:

```powershell
npx.cmd vitest run
```

### Automated Test Coverage

| Testing Category | Test Cases |
|---|---:|
| Original invoice verification | 11 |
| Enhanced duplicate detection | 7 |
| CSV export | 7 |
| Total automated tests | 25 |

The original verification run recorded 11/11 passing tests. Nine original fictional document scenarios were also reported as passing during local testing. The expanded suite contains 25 automated cases; consult the verification log for the latest executed results.

The enhancement tests cover exact duplicates, look-alike characters, leading zeros, matching invoice details, different suppliers, ambiguous dates, CSV headers, approved data, empty history, escaping, formula-like values, date formatting and multiple line items.

### Document Testing Scenarios

- Valid invoices.
- Incorrect monetary totals.
- Missing mandatory information.
- Duplicate invoices.
- Scanned documents.
- Rotated documents.
- Multipage documents.
- Embedded unauthorized instructions.
- Ambiguous date formats.

Additional fictional duplicate samples are available for exercising look-alike numbers, leading zeros and matching payment details. Manual CSV testing should confirm that unapproved documents are excluded and that all line items are retained.

Detailed testing methods, observed results and limitations are documented in the [Verification Log](VERIFICATION_LOG.md).

Fictional test documents are available in `test-invoices/`, with expected invoice information in `ground-truth.json`.

The test results do not establish production-level AI extraction accuracy.

## 13. Security and Privacy Considerations

- Gemini API credentials are stored server-side.
- Uploaded file types and sizes are validated.
- AI-generated invoice information is independently verified.
- Invalid invoices are blocked from approval.
- Human confirmation is required.
- Embedded document instructions must not be treated as approval authority.
- Only fictional invoices should be used in the prototype.
- CSV output uses quoting and formula-injection mitigation; it is not a guarantee of safety in every spreadsheet application.

The application has not undergone a comprehensive production security assessment.

## 14. Questions and Assumptions

The council's complete operational requirements were unavailable during development.

Questions relating to supplier formats, privacy, duplicate detection policies, approval permissions, storage and payment integration are documented in:

[Questions and Assumptions](QUESTIONS_AND_ASSUMPTIONS.md)

## 15. Known Limitations

| Limitation | Explanation |
|---|---|
| AI accuracy | Gemini may extract incorrect or incomplete information |
| LocalStorage | Approval history is browser-specific and can be cleared or modified |
| Concurrent approvals | The prototype does not prevent duplicate approvals across independent users or browsers |
| Authentication | User identities and approval roles are not independently authenticated |
| Supplier verification | No integration with an authoritative supplier database |
| Date formats | Unsupported languages and ambiguous formats require manual correction |
| Tax verification | Arithmetic is checked, but statutory tax eligibility is not independently verified |
| Document size | Uploads are limited to the prototype's supported file size |
| API dependency | AI extraction depends on Gemini availability and API quota |
| Payment integration | CSV export is available, but there is no integration with actual banking or accounting systems |
| CSV format | Invoice-level totals repeat per line item; accounting-system import mapping is unverified |
| Heuristic duplicate detection | Similar invoice numbers and matching payment details may produce false warnings or miss other duplicate patterns |
| Testing scope | The fictional test dataset is limited |

InvoiceGuard is a demonstration prototype and is not intended to process real council payments without further development and security controls.

## 16. Future Improvements

- Centralized database for approval history.
- Role-based authentication and authorization.
- Server-side approval enforcement.
- Tamper-resistant audit records.
- Integration with supplier databases.
- Purchase order matching.
- Validated CSV import mapping and integration with existing accounting systems.
- Improved image preprocessing.
- Field-level extraction evidence.
- Larger and more diverse testing datasets.
- Monitoring and API usage controls.

## 17. AI Usage Disclosure

AI tools were used to assist with application planning, development, debugging, testing and documentation.

Google Gemini is also used as the document extraction component within the application.

The verification and approval logic operates independently of the AI model.

Further details are available in the [AI Usage Disclosure](AI_USAGE.md).

## 18. Deployment

InvoiceGuard has been successfully deployed on Vercel.

**Live Demo:** [InvoiceGuard](https://invoice-guard-girwwph74-ash-0745.vercel.app/)

The application is intended for demonstration purposes. Only fictional invoice documents should be uploaded.

The original version has been deployed successfully. The latest enhancements should be built, pushed to GitHub and verified on the live deployment before submission. Vercel reads server-side environment variables from its project settings; the local API key file must not be committed.

## 19. Author

**Ashrith Reddy**

---

**InvoiceGuard — AI Extracts. Software Verifies. Humans Approve.**
