# Questions and Assumptions

## Questions for the Council

1. What invoice formats and currencies are accepted?

2. Are there standard supplier invoice templates?

3. Which date conventions are used by suppliers?

4. How is a duplicate invoice currently identified?

5. Is an existing supplier database available?

6. What is the acceptable tolerance for rounding errors?

7. Can confidential invoices be processed using
   external AI services?

8. Who has permission to approve invoices?

9. How long should approval records be retained?

10. Does the council require integration with its
    existing payment system?

## Assumptions

- PDF, PNG, JPEG and WebP files are supported.
- Only fictional documents are used in this prototype.
- Common date formats are supported.
- Ambiguous dates require manual correction.
- Monetary calculations allow a one-cent or
  one-penny rounding tolerance.
- AI is used for extraction, not approval.
- Deterministic TypeScript rules verify extracted data.
- Final approval requires human confirmation.
- Approval history is stored in browser localStorage.
- Approval does not initiate an actual payment.
- Production deployment would require authentication,
  a shared database and payment system integration.