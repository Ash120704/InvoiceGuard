"use client";

import { useState, useEffect } from "react";
import type { Invoice } from "@/lib/types";
import { validateInvoice } from "@/lib/validate";
import { generateCSV } from "@/lib/csv";

import {
  getApprovedInvoices,
  saveApprovedInvoices
} from "@/lib/ledger";

import type { ApprovedInvoice } from "@/lib/ledger";

export default function Home() {

  // States

  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [result, setResult] = useState<Invoice | null>(null);
  const [originalResult, setOriginalResult] =
  useState<Invoice | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [consent, setConsent] = useState(false);
  const [mimeType, setMimeType] = useState("");
  const [hash, setHash] = useState("");

  const [history, setHistory] =
    useState<ApprovedInvoice[]>([]);

  const [confirmed, setConfirmed] = useState(false);

  const [approvalMessage, setApprovalMessage] =
    useState("");

  const [historyReady, setHistoryReady] =
    useState(false);

  // Handle invoice upload

  function handleUpload(
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    const selectedFile = e.target.files?.[0];

    if (selectedFile) {
      setFile(selectedFile);
      setPreview(URL.createObjectURL(selectedFile));
      setResult(null);
      setOriginalResult(null);
      setError("");
      setHash("");
      setMimeType("");
      setConfirmed(false);
      setConsent(false);
      setApprovalMessage("");
    }
  }

  // Release previous preview URL

  useEffect(() => {
    return () => {
      if (preview) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  // Load approval history

  useEffect(() => {
    function loadHistory() {
      try {
        setHistory(getApprovedInvoices());
        setHistoryReady(true);
        setConfirmed(false);
      } catch {
        setError("Approval history could not be loaded.");
        setHistoryReady(false);
      }
    }

    queueMicrotask(loadHistory);

    window.addEventListener("storage", loadHistory);

    return () => {
      window.removeEventListener("storage", loadHistory);
    };
  }, []);

  // Extract invoice using Gemini

  async function handleExtract() {

    if (!file || !consent) return;

    setLoading(true);
    setError("");
    setResult(null);
    setConfirmed(false);
    setApprovalMessage("");

    try {
      const formData = new FormData();

      formData.append("invoice", file);
      formData.append("consent", "yes");

      const response = await fetch("/api/extract", {
        method: "POST",
        body: formData
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error);
      }

      setResult(data.invoice);
      setOriginalResult(data.invoice);
      setMimeType(data.mimeType);
      setHash(data.hash);

    } catch (err) {

      setError(
        err instanceof Error
          ? err.message
          : "Extraction failed"
      );

    } finally {
      setLoading(false);
    }
  }

  // Traditional verification

  const verification = result
    ? validateInvoice(result, mimeType, hash, history)
    : null;

  // Human approval
function updateField(
  field: Exclude<keyof Invoice, "items">,
  value: string
) {
  setResult(previous =>
    previous
      ? {
          ...previous,
          [field]: value
        }
      : null
  );

  setConfirmed(false);
  setApprovalMessage("");
}
function updateItem(
  index: number,
  field: "description" | "quantity" | "unit_price" | "amount",
  value: string
) {
  setResult(previous => {
    if (!previous) return null;

    return {
      ...previous,

      items: previous.items.map((item, i) =>
        i === index
          ? {
              ...item,
              [field]: value
            }
          : item
      )
    };
  });

  setConfirmed(false);
  setApprovalMessage("");
}
function handleDownloadCSV() {

  if (!historyReady || history.length === 0) {
    return;
  }

  const csv = generateCSV(history);

  const blob = new Blob(
    ["\uFEFF", csv],
    { type: "text/csv;charset=utf-8;" }
  );

  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");

  link.href = url;

  link.download = "approved-invoices.csv";

  document.body.appendChild(link);

  link.click();

  document.body.removeChild(link);

  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
  function handleApprove() {

    if (
      !result ||
      !hash ||
      !confirmed ||
      !verification ||
      !historyReady
    ) {
      return;
    }

    try {
      const latestHistory = getApprovedInvoices();

      const latestVerification = validateInvoice(
        result,
        mimeType,
        hash,
        latestHistory
      );

      if (
        latestVerification.verdict === "Do not approve"
      ) {
        setHistory(latestHistory);
        setConfirmed(false);

        setError(
          "Approval blocked. Resolve the verification issues."
        );

        return;
      }

      if (
        JSON.stringify(latestVerification) !==
        JSON.stringify(verification)
      ) {
        setHistory(latestHistory);
        setConfirmed(false);

        setError(
          "Verification results changed. Review again."
        );

        return;
      }

      const record: ApprovedInvoice = {
        hash: hash,
        invoice: result,
        approvedAt: new Date().toISOString()
      };

      const updatedHistory = [
        ...latestHistory,
        record
      ];

      saveApprovedInvoices(updatedHistory);

      setHistory(updatedHistory);
      setConfirmed(false);
      setError("");

      setApprovalMessage(
        "Invoice approval recorded successfully. No payment initiated."
      );

    } catch {
      setError("Unable to save approval history.");
    }
  }

  // User interface

  return (
    <main>

      <h1>InvoiceGuard</h1>

      <p>
        AI-powered invoice extraction and verification
      </p>

      {/* Invoice upload section */}

      <div className="upload-box">

        <h2>Upload an invoice</h2>

        <input
          type="file"
          accept=".pdf,.png,.jpg,.jpeg,.webp"
          onChange={handleUpload}
          disabled={loading}
        />

        {file && (
          <p>Selected file: {file.name}</p>
        )}

        <label>
          <input
            type="checkbox"
            checked={consent}
            disabled={loading}
            onChange={(e) =>
              setConsent(e.target.checked)
            }
          />

          This invoice contains fictional data.
          I consent to sending it to Gemini.
        </label>

        <button
          onClick={handleExtract}
          disabled={!file || loading || !consent}
        >
          {loading ? "Extracting..." : "Extract Invoice"}
        </button>

        {error && (
          <p style={{ color: "red" }}>
            {error}
          </p>
        )}

      </div>

      {/* Invoice workspace */}

      {file && (

        <div className="workspace">

          {/* Original document */}

          <div className="panel">

            <h2>Original Invoice</h2>

            <object
              data={preview}
              type={file.type}
              className="invoice-preview"
            >
              <a href={preview}>Open invoice</a>
            </object>

          </div>

          {/* Extracted information */}

          <div className="panel">

            <h2>Extracted Information - Editable</h2>

            {result !== null ? (

  <div className="invoice-fields">

    {([
      ["vendor", "Vendor"],
      ["invoice_number", "Invoice Number"],
      ["invoice_date", "Invoice Date"],
      ["due_date", "Due Date"],
      ["currency", "Currency"],
      ["subtotal", "Subtotal"],
      ["tax", "Tax"],
      ["discount", "Discount"],
      ["other_charges", "Other Charges"],
      ["tax_rate", "Tax Rate"],
      ["total", "Grand Total"]
    ] as const).map(([field, label]) => (

      <div className="form-field" key={field}>

        <label>{label}</label>

        <input
          type="text"
          value={result[field]}
          onChange={(e) =>
            updateField(field, e.target.value)
          }
        />

      </div>

    ))}

    <h3>Line Items</h3>

    {result.items.map((item, index) => (

      <div className="line-item" key={index}>

        <h4>Item {index + 1}</h4>

        {([
          ["description", "Description"],
          ["quantity", "Quantity"],
          ["unit_price", "Unit Price"],
          ["amount", "Amount"]
        ] as const).map(([field, label]) => (

          <div className="form-field" key={field}>

            <label>{label}</label>

            <input
              type="text"
              value={item[field]}
              onChange={(e) =>
                updateItem(index, field, e.target.value)
              }
            />

          </div>

        ))}

      </div>

    ))}

    <details>
      <summary>View original AI response</summary>

      <pre>
        {JSON.stringify(originalResult, null, 2)}
      </pre>

    </details>

  </div>

) : (

  <p>Extracted details will appear here.</p>

)}

            {/* Verification results */}

            {verification && (

              <div className="verification-box">

                <h2>Verification Results</h2>

                <h3>{verification.verdict}</h3>

                {verification.checks.map((check, index) => (

                  <div
                    key={index}
                    className={`check-result ${check.status}`}
                  >
                    <strong>{check.field}</strong>

                    <p>{check.message}</p>

                  </div>

                ))}

                {/* Human confirmation */}

                <div className="approval-box">

                  <h3>Human Confirmation</h3>

                  <label>

                    <input
                      type="checkbox"
                      checked={confirmed}
                      disabled={
                        verification.verdict === "Do not approve"
                      }
                      onChange={(e) =>
                        setConfirmed(e.target.checked)
                      }
                    />

                    I have compared the extracted information
                    with the original invoice, investigated all
                    warnings and confirmed payment eligibility.

                  </label>

                  <button
                    onClick={handleApprove}
                    disabled={
                      !confirmed ||
                      !hash ||
                      !historyReady ||
                      verification.verdict === "Do not approve"
                    }
                  >
                    Approve Invoice
                  </button>

                  {approvalMessage && (

                    <p style={{ color: "green" }}>
                      {approvalMessage}
                    </p>

                  )}

                </div>

              </div>

            )}

          </div>

        </div>

      )}

      {/* Approval history */}

      <div
        className="panel"
        style={{ marginTop: "25px" }}
      >

        <h2>
          Approval History ({history.length})
        </h2>
<button
  onClick={handleDownloadCSV}
  disabled={!historyReady || history.length === 0}
  style={{ marginBottom: "15px" }}
>
  Download Approved Invoices (CSV)
</button>
        {history.length === 0 ? (

          <p>No approved invoices yet.</p>

        ) : (

          <table className="history-table">

            <thead>

              <tr>
                <th>Vendor</th>
                <th>Invoice Number</th>
                <th>Total</th>
                <th>Approved At</th>
              </tr>

            </thead>

            <tbody>

              {history.map((record, index) => (

                <tr key={index}>

                  <td>
                    {record.invoice.vendor}
                  </td>

                  <td>
                    {record.invoice.invoice_number}
                  </td>

                  <td>
                    {record.invoice.currency}{" "}
                    {record.invoice.total}
                  </td>

                  <td>
                    {new Date(
                      record.approvedAt
                    ).toLocaleString()}
                  </td>

                </tr>

              ))}

            </tbody>

          </table>

        )}

      </div>

    </main>
  );
}