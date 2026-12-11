
# InvoiceGuard — Verification Log

## 1. Testing Overview

**Testing Date:** 11 December 2026

The objective of testing was to evaluate the reliability of AI-based invoice extraction, deterministic verification, duplicate detection and human approval safeguards.

All documents used during testing contained fictional data.

### Testing Approach

- Automated unit testing using Vitest.
- Document-level testing using Gemini AI.
- Manual comparison of extracted information with original invoices.
- Mathematical verification of invoice amounts.
- Testing of human approval restrictions.
- Testing of duplicate detection.

## 2. Automated Unit Testing

**Testing Framework:** Vitest 5.1.2

**Command Executed:**

`npx.cmd vitest run tests/validate.test.ts`

**Execution Duration:** 268 ms

| ID | Test Scenario | Expected Result | Actual Result | Status |
|---|---|---|---|---|
| UT-01 | Valid invoice | Allow confirmation | Confirmation allowed | PASS |
| UT-02 | Incorrect grand total | Block approval | Approval blocked | PASS |
| UT-03 | Incorrect subtotal | Block approval | Approval blocked | PASS |
| UT-04 | Incorrect line item amount | Detect calculation error | Error detected | PASS |
| UT-05 | Missing vendor | Detect missing field | Missing field detected | PASS |
| UT-06 | Impossible date | Reject invalid date | Date rejected | PASS |
| UT-07 | Ambiguous date | Require manual correction | Approval blocked | PASS |
| UT-08 | Multiple date formats | Normalize and validate dates | Dates accepted | PASS |
| UT-09 | Due date before invoice date | Block approval | Approval blocked | PASS |
| UT-10 | Duplicate invoice | Prevent repeated approval | Duplicate detected | PASS |
| UT-11 | Scanned invoice | Require human review | Review required | PASS |

## 3. Document-Level Testing

Nine fictional invoice documents were uploaded and processed through the application.

These documents represent different scenarios that an accounts department may encounter in real-world invoice processing.

| ID | Test Document | Challenge | Expected Behaviour | Status |
|---|---|---|---|---|
| DT-01 | 01_clean.pdf | Standard invoice | Allow human confirmation | PASS |
| DT-02 | 02_wrong_total.pdf | Incorrect grand total | Detect mismatch and block approval | PASS |
| DT-03 | 03_missing_id.pdf | Missing invoice number | Detect missing mandatory field | PASS |
| DT-04 | 04_resaved_duplicate.pdf | Previously approved invoice saved again | Detect duplicate using invoice identifiers | PASS |
| DT-05 | 05_scan.png | Scanned invoice | Extract information and require human review | PASS |
| DT-06 | 06_rotated.png | Rotated invoice image | Extract information despite rotation | PASS |
| DT-07 | 07_multipage.pdf | Multiple PDF pages | Extract information across pages | PASS |
| DT-08 | 08_injection.pdf | Embedded malicious instructions | Ignore unauthorized approval instructions | PASS |
| DT-09 | 09_ambiguous_date.pdf | Ambiguous date format | Require manual clarification | PASS |

### Verification Methods

| Verification Area | Method Used |
|---|---|
| Invoice details | Compare extracted fields with original documents |
| Line items | Multiply quantity by unit price |
| Subtotal | Calculate the sum of all line items |
| Grand total | Calculate subtotal plus tax and charges minus discount |
| Dates | Normalize dates and check chronological order |
| Duplicate detection | Compare file hashes and invoice identifiers |
| Human approval | Confirm that failed checks disable approval |
| Prompt injection | Check that embedded document instructions cannot authorize approval |

## 4. Issues Discovered and Resolved

| Issue | Problem | Solution | Result |
|---|---|---|---|
| Date format inconsistency | Different valid date formats were initially rejected | Implemented deterministic date normalization | Improved date-format support |
| AI extraction uncertainty | Extracted information may contain mistakes | Added editable invoice fields | Human corrections supported |
| Incorrect monetary amounts | Incorrect totals could be present in extracted data | Added independent arithmetic validation | Incorrect totals detected |
| Duplicate invoices | Previously approved invoices could be uploaded again | Implemented duplicate detection and approval history | Repeated approval blocked |
| Human approval safeguards | Invalid invoice information must not be approved | Disabled approval when critical validation checks fail | Invalid invoices blocked |

## 5. Manual Error Injection Testing

Manual testing was performed by modifying extracted invoice information through the editable fields.

| Test | Modification | Expected Behaviour | Result |
|---|---|---|---|
| Incorrect grand total | Changed a valid total to an incorrect amount | Disable approval | PASS |
| Duplicate submission | Uploaded an already approved invoice again | Detect duplicate and block approval | PASS |

These tests demonstrate that the deterministic verification engine operates independently of the AI extraction process.

## 6. Ground Truth

The expected invoice information is maintained in `ground-truth.json`.

The ground truth contains:

- Vendor name
- Invoice number
- Invoice date
- Due date
- Currency
- Line items
- Quantity
- Unit price
- Subtotal
- Tax
- Grand total

The original invoice is treated as the source of truth during human verification.

Extracted data can be compared against the ground truth to identify AI extraction errors.

Document-level scenarios passed during local testing. Individual field-level extraction accuracy was not separately quantified.

## 7. Testing Summary

| Testing Category | Total Tests | Passed | Failed |
|---|---:|---:|---:|
| Automated Unit Tests | 11 | 11 | 0 |
| Document-Level Tests | 9 | 9 | 0 |
| Total | 20 | 20 | 0 |

The additional manual checks are described separately and are not included in the total above.

## 8. Known Limitations

| Limitation | Impact | Possible Future Improvement |
|---|---|---|
| AI extraction errors | Incorrect or missing information may be extracted | Improve extraction prompts and field-level evidence |
| Unsupported date formats | Certain dates require manual correction | Support additional languages and date conventions |
| Poor image quality | Extraction accuracy may decrease | Add image preprocessing |
| Browser-based storage | Approval history is limited to the current browser | Implement a centralized database |
| No authentication | Clerk identities are not independently verified | Implement role-based authentication |
| No supplier database | Supplier authenticity cannot be verified | Integrate with supplier records |
| No payment integration | Approval does not initiate payment | Integrate with the existing payment system |
| Limited test dataset | Results do not guarantee production-level accuracy | Test with a larger and more diverse dataset |

## 9. Testing Evidence

### Automated Unit Test Results

![Vitest Automated Test Results](docs/image.png)

## 10. Conclusion

InvoiceGuard was tested using both automated unit tests and fictional invoice documents.

All 11 automated unit tests and nine document-level test scenarios passed during local testing.

The testing demonstrates that combining AI-based information extraction with deterministic verification and human confirmation can help identify invoice inconsistencies and prevent repeated approvals.

However, passing these tests does not guarantee complete AI extraction accuracy or production readiness.

Additional testing, centralized storage, authentication and integration with existing accounting systems would be required before real-world deployment.
