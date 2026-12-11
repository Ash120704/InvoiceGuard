# AI Usage Disclosure

AI tools were used during development for:

- Planning the application architecture.
- Generating and reviewing code.
- Debugging implementation errors.
- Designing validation rules.
- Creating fictional test invoices.
- Generating automated test cases.
- Preparing documentation.

## AI in the Application

Google Gemini extracts structured invoice information
from PDF documents and images.

Traditional TypeScript code independently verifies
the extracted information.

The AI does not authorize payments or approve invoices.

## Human Involvement

The implementation was tested locally, and extracted
information was reviewed using fictional invoices.

A human clerk must confirm the extracted information
before recording an approval.