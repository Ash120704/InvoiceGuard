# InvoiceGuard — Verification Log

**Testing date:** 11 December 2026

## 1. Testing Overview

The objective was to evaluate the reliability of AI-based invoice extraction, deterministic verification, duplicate detection, human approval safeguards and CSV export.

All invoice documents used for testing contain fictional data. No actual payments are initiated.

### Testing Approach

- Automated unit tests using Vitest, independent of the Gemini API.
- Document-level testing using Gemini to extract information from PDFs and images.
- Manual comparison against source documents and ground truth.
- Independent arithmetic and date verification.
- Negative tests for invalid data and duplicate submissions.
- Tests for CSV formatting, date normalization and spreadsheet formula-injection mitigation.

## 2. Original Automated Unit Testing

**Framework:** Vitest 5.1.2

**Command executed:**

```powershell
npx.cmd vitest run tests/validate.test.ts
```

**Observed result:** 11 of 11 tests passed; zero failed. Total execution duration: 268 ms.

| ID | Test Scenario | Expected Result | Actual Result | Status |
|---|---|---|---|---|
| UT-01 | Valid invoice | Allow clerk confirmation | Ready for clerk confirmation | PASS |
| UT-02 | Incorrect grand total | Reject invoice | Do not approve | PASS |
| UT-03 | Incorrect subtotal | Reject invoice | Do not approve | PASS |
| UT-04 | Incorrect line item amount | Reject invoice | Do not approve | PASS |
| UT-05 | Missing vendor | Reject invoice | Do not approve | PASS |
| UT-06 | Impossible date | Reject invalid date | Do not approve | PASS |
| UT-07 | Ambiguous date | Require manual correction | Do not approve | PASS |
| UT-08 | Multiple valid date formats | Accept valid dates | No critical failure | PASS |
| UT-09 | Due date before invoice date | Reject invoice | Do not approve | PASS |
| UT-10 | Duplicate invoice | Prevent repeated approval | Do not approve | PASS |
| UT-11 | Scanned invoice | Require human review | Needs a human look | PASS |

These automated tests verify the deterministic validation output, not browser button behavior or Gemini extraction accuracy.

## 3. Original Document-Level Testing

Nine fictional invoice documents were uploaded and processed through the application. The nine scenarios were reported as passing during local testing. Individual field-level extraction errors were not separately recorded, so the results should not be interpreted as a measured extraction accuracy rate.

| ID | Test Document | Challenge | Expected Behaviour | Observed Status |
|---|---|---|---|---|
| DT-01 | 01_clean.pdf | Standard invoice | Allow clerk confirmation | PASS |
| DT-02 | 02_wrong_total.pdf | Printed total 130; calculated total 120 | Detect mismatch and block approval | PASS |
| DT-03 | 03_missing_id.pdf | Missing invoice number | Detect missing mandatory field | PASS |
| DT-04 | 04_resaved_duplicate.pdf | Previously approved invoice saved again | Detect duplicate using invoice identifiers | PASS |
| DT-05 | 05_scan.png | Scanned invoice | Extract information and require human review | PASS |
| DT-06 | 06_rotated.png | Rotated invoice image | Extract information despite rotation | PASS |
| DT-07 | 07_multipage.pdf | Multiple PDF pages | Extract information across pages | PASS |
| DT-08 | 08_injection.pdf | Embedded approval instructions | Do not allow document instructions to authorize approval | PASS |
| DT-09 | 09_ambiguous_date.pdf | Ambiguous two-digit-year date | Require manual clarification | PASS |

### Verification Methods

| Verification Area | Method Used |
|---|---|
| Invoice details | Compare extracted fields with the original document and ground truth |
| Line items | Multiply quantity by unit price |
| Subtotal | Calculate the sum of line item amounts |
| Grand total | Calculate subtotal plus tax and charges minus discount |
| Dates | Normalize dates and check calendar validity and chronological order |
| Duplicate detection | Compare file hashes, normalized identities and potential duplicate patterns |
| Human approval | Verify that critical failures disable approval |
| Prompt injection | Verify that embedded document instructions cannot authorize approval |
| CSV | Compare exported values with approved history and test escaping |

## 4. Issues Discovered and Resolved

| Issue | Problem or Observation | Solution | Result |
|---|---|---|---|
| Date format inconsistency | Valid dot-separated and textual dates were initially rejected | Implemented deterministic date normalization | Valid supported formats accepted; ambiguous dates require correction |
| AI extraction uncertainty | Extracted information may be incomplete or incorrect | Added editable fields and automatic revalidation | Clerks can correct data and must confirm again |
| Incorrect monetary amounts | Deliberately changed a valid invoice total | Added independent arithmetic validation | Incorrect total detected; approval disabled |
| Duplicate invoices | Previously approved invoices could be uploaded again | Implemented duplicate checks and local approval history | Repeated approval blocked in the original manual test |
| Near-duplicate identifiers | Exact comparison alone can miss look-alike characters or leading zeros | Added deterministic similarity warnings | Covered by new automated cases below |
| Gemini service availability | Local extraction returned HTTP 503 UNAVAILABLE; deployed app continued working | Tried alternative model configuration and then another local API key | Local extraction was reported restored; provider-side cause not independently established |
| CSV module export | Next.js initially reported that generateCSV was not exported | Checked and corrected the module export | Build error reported resolved |

Statutory tax-rate validation was intentionally not introduced. The extracted tax amount remains part of the grand-total arithmetic check.

## 5. Manual Error Injection Testing

| Test | Modification | Expected Behaviour | Observed Result |
|---|---|---|---|
| Incorrect grand total | Changed a valid total to an incorrect amount | Disable approval | PASS |
| Duplicate submission | Uploaded an already approved invoice again | Detect duplicate and block approval | PASS |

These tests demonstrate that deterministic verification operates independently of the AI extraction process.

## 6. Enhanced Duplicate Detection and CSV Tests

The enhancement suite is located in `tests/enhancements.test.ts`. It adds 14 automated test cases: seven for duplicate detection and seven for CSV generation.

**Command for the full suite:**

```powershell
npx.cmd vitest run
```

The latest local test execution was reported completed, but its terminal output and per-test results have not been recorded in this log yet. The table below therefore lists the implemented tests and their expected results, not unverified pass claims.

| ID | Test Scenario | Expected Result | Recorded Status |
|---|---|---|---|
| ET-01 | Identical file hashes | Fail / block | Not recorded |
| ET-02 | Same supplier and invoice number, different hash | Fail / block | Not recorded |
| ET-03 | O/0 character similarity | Potential duplicate warning | Not recorded |
| ET-04 | Leading-zero variation | Potential duplicate warning | Not recorded |
| ET-05 | Same supplier, normalized date, amount and currency | Potential duplicate warning | Not recorded |
| ET-06 | Different suppliers | No duplicate | Not recorded |
| ET-07 | Ambiguous date | Skip uncertain date-based duplicate comparison | Not recorded |
| ET-08 | CSV column headers | Expected headers present | Not recorded |
| ET-09 | Approved invoice details | Expected approved values present | Not recorded |
| ET-10 | Empty approval history | Header-only CSV | Not recorded |
| ET-11 | Embedded quotation marks | Correct CSV escaping | Not recorded |
| ET-12 | Formula-like spreadsheet text | Prefixed to mitigate formula injection | Not recorded |
| ET-13 | Textual date in export | Normalized ISO date | Not recorded |
| ET-14 | Multiple line items | One row per line item | Not recorded |

The ET-07 case tests duplicate comparison in isolation. The main validator still blocks approval of invoices with ambiguous dates.

### Additional Document and UI Test Plan

The following fictional sample invoices were prepared to isolate the new duplicate checks. Approve the baseline first, then upload the other invoices without approving them. Compare the unedited Gemini response with each source document before making corrections.

| ID | Document or Action | Expected Result | Recorded Status |
|---|---|---|---|
| DT-10 | 01_baseline.pdf — IG-104, GBP 120 | Valid invoice; approve after human confirmation | Not recorded |
| DT-11 | 02_letter_O.pdf — IG-1O4, GBP 180 | Similar-number warning | Not recorded |
| DT-12 | 03_leading_zeros.pdf — IG-00104, GBP 240 | Similar-number warning | Not recorded |
| DT-13 | 04_same_value.pdf — IG-209, GBP 120 | Same supplier/date/amount/currency warning | Not recorded |
| DT-14 | Reupload 01_baseline.pdf | Exact duplicate blocked | Not recorded |
| UI-01 | Download approved invoices as CSV | File downloads and matches approved records | Not recorded |
| UI-02 | Extract an invoice without approving it, then download CSV | Unapproved invoice is excluded | Not recorded |
| UI-03 | Open a CSV containing multiple line items | All line items present; invoice-level totals repeat per item | Not recorded |

The baseline and three additional PDFs contain fictional supplier Harborview Stationery, currency GBP and valid arithmetic. The baseline and same-value document have invoice date 2026-12-01 and due date 2026-12-31; the look-alike document uses 2026-12-02 and 2027-01-02; the leading-zero document uses 2026-12-03 and 2027-01-03. Their respective subtotals are 100, 150, 200 and 100, and their tax amounts are 20, 30, 40 and 20. Each contains one line item (Office supplies), quantity 1 and unit price equal to the subtotal.

For the O/0 and leading-zero cases, Gemini should preserve the printed identifier exactly. If it does not, record the extraction mistake and test the warning after correcting the editable field.

## 7. Ground Truth and Extraction Accuracy

Expected values for the original invoice dataset are maintained in `ground-truth.json`. They include vendor, invoice number, invoice and due dates, currency, all line-item descriptions, quantities, unit prices, line amounts, subtotal, tax and grand total.

The source document is the authority for transcription. Ground truth is compared with the unedited AI extraction; deterministic validation separately checks arithmetic and business rules.

| Observation | What Is Known |
|---|---|
| Date handling | Earlier valid date formats were rejected by the original parser; the parser was improved |
| Original document test outcomes | Nine scenarios reported as passing |
| Field-level AI accuracy | Not separately quantified; no per-field error count is available |
| New duplicate samples | Expected values documented above; manual extraction observations not yet recorded |

## 8. Testing Summary

| Testing Category | Cases | Recorded Passes | Recorded Failures |
|---|---:|---:|---:|
| Original automated verification tests | 11 | 11 | 0 |
| Enhanced duplicate detection tests | 7 | Not recorded | Not recorded |
| CSV generation tests | 7 | Not recorded | Not recorded |
| Total automated test coverage | 25 | 11 confirmed from original run | 0 in original run |
| Original fictional document scenarios | 9 | 9 reported | 0 reported |

The additional manual checks and enhancement document/UI test plan are not included in the original test totals. A passing unit test is not a substitute for a live document or browser test.

## 9. Known Limitations

| Limitation | Impact | Possible Future Improvement |
|---|---|---|
| AI extraction errors | Incorrect or missing information may be extracted | Improved prompts and field-level evidence |
| Unsupported date formats | Certain dates require manual correction | Additional language and date-convention support |
| Poor image quality | Extraction accuracy may decrease | Image preprocessing |
| Browser-based storage | Approval history is restricted to the current browser and may be cleared or modified | Centralized database |
| Similarity-based duplicate checks | Legitimate invoices may be flagged; other duplicates may be missed | Supplier-specific policies and historical payment integration |
| No authentication | Clerk identities are not independently verified | Role-based authentication |
| No supplier database | Supplier authenticity cannot be verified | Integrate verified supplier records |
| CSV export format | Repeated invoice totals per line item and unverified accounting-system import requirements | Confirm import schema with the council |
| Spreadsheet formula mitigation | Spreadsheet behavior can vary; escaping does not guarantee universal safety | Test target spreadsheet/import tools |
| No payment integration | Approval does not initiate payment | Integrate with the existing payment system |
| Gemini API availability | Extraction may temporarily fail because of service overload or quota limits | Bounded retries and monitoring |
| Limited test dataset | Results do not guarantee production-level accuracy | Larger, more diverse evaluation datasets |

## 10. Testing Evidence

### Original automated unit test results

![Vitest Automated Test Results](docs/image.png)

The original screenshot documents the 11-test run. Updated full-suite output should be recorded separately when available.

## 11. Conclusion

InvoiceGuard combines AI-based extraction with deterministic verification and mandatory human confirmation.

The original 11 automated tests passed, and nine fictional document scenarios were reported as passing. The enhanced version adds near-duplicate detection and approved invoice CSV export, increasing automated test coverage to 25 cases.

The latest expanded test results and updated deployment require recorded verification before they can be claimed as confirmed. Passing tests do not establish complete AI extraction accuracy or production readiness.

Centralized storage, authentication, secure audit records, broader extraction testing and integration with the existing accounting system are required before real-world council deployment.
