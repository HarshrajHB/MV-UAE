import { useState, type Dispatch, type SetStateAction } from "react";
import { createPortal } from "react-dom";
import { CheckIcon, LockClosedIcon } from "@radix-ui/react-icons";
import { KeyboardInput } from "./mobile";
import {
  calcPartnerDiscount,
  type PartnerPrototypeState,
  type PartnerTransaction,
  type PartnerVenue,
} from "./partnerVenueTypes";
import "./partner-venue.css";

export function MemberDirectPayment({
  planId,
  planTitle,
  planCheckedIn,
  venue,
  memberName,
  state,
  setState,
  onBackToPlan,
  onNotify,
}: {
  planId: string;
  planTitle: string;
  planCheckedIn: boolean;
  venue: PartnerVenue;
  memberName: string;
  state: PartnerPrototypeState;
  setState: Dispatch<SetStateAction<PartnerPrototypeState>>;
  onBackToPlan: () => void;
  onNotify: (text: string) => void;
}) {
  const existingTxn = state.transactions.find((t) => t.planId === planId);
  const [amountStr, setAmountStr] = useState(
    existingTxn ? String(existingTxn.originalAmount) : "200.00"
  );
  const [checkoutTxnId, setCheckoutTxnId] = useState(
    existingTxn && existingTxn.paymentStatus !== "Paid" ? existingTxn.id : ""
  );
  const [paymentMethod, setPaymentMethod] = useState<"Card" | "Apple Pay" | "Google Pay">("Card");
  const [error, setError] = useState("");
  const screenNode = document.querySelector<HTMLElement>('[data-testid="device-screen"]');

  const parsedAmount = Number(amountStr) || 0;
  const preview = calcPartnerDiscount(parsedAmount);
  const activeTxn = state.transactions.find((t) => t.id === checkoutTxnId) || existingTxn;

  const proceedToCheckout = () => {
    setError("");
    if (!planCheckedIn) {
      setError("Please complete meeting check-in before paying.");
      return;
    }
    if (parsedAmount <= 0) {
      setError("Please enter a valid positive bill amount.");
      return;
    }
    const calc = calcPartnerDiscount(parsedAmount);
    if (activeTxn && activeTxn.paymentStatus !== "Paid") {
      setState((old) => ({
        ...old,
        transactions: old.transactions.map((t) =>
          t.id === activeTxn.id
            ? {
                ...t,
                originalAmount: calc.original,
                discountAmount: calc.discount,
                payableAmount: calc.payable,
                paymentStatus: "Not Started",
              }
            : t
        ),
      }));
      setCheckoutTxnId(activeTxn.id);
      return;
    }
    const txn: PartnerTransaction = {
      id: "txn-" + Date.now(),
      planId,
      planTitle,
      venueId: venue.id,
      venueName: venue.name,
      memberName: memberName || "Aisha",
      originalAmount: calc.original,
      discountAmount: calc.discount,
      payableAmount: calc.payable,
      paymentStatus: "Not Started",
      createdAt: new Date().toISOString(),
    };
    setState((old) => ({ ...old, transactions: [txn, ...old.transactions] }));
    setCheckoutTxnId(txn.id);
  };

  // Payment Successful Screen
  if (activeTxn && activeTxn.paymentStatus === "Paid") {
    return (
      <div className="pv-shell">
        <header className="pv-sticky-header">
          <button type="button" className="pv-back-btn" onClick={onBackToPlan} aria-label="Back">‹</button>
          <strong>Payment Receipt</strong>
          <span />
        </header>
        <div className="pv-success-panel">
          <span className="pv-success-icon"><CheckIcon /></span>
          <p className="pv-eyebrow">PAYMENT COMPLETE</p>
          <h1>Payment Successful</h1>
          <div className="pv-saved-callout">
            You saved AED {activeTxn.discountAmount.toFixed(2)} with Meetvoy.
          </div>
          <div className="pv-kv-card">
            <div><span>Partner Venue</span><strong>{activeTxn.venueName}</strong></div>
            <div><span>Original Bill</span><strong>AED {activeTxn.originalAmount.toFixed(2)}</strong></div>
            <div><span>Meetvoy Discount (10%)</span><strong>−AED {activeTxn.discountAmount.toFixed(2)}</strong></div>
            <div><span>Amount Paid</span><strong>AED {activeTxn.payableAmount.toFixed(2)}</strong></div>
            <div><span>Transaction Reference</span><strong>{activeTxn.transactionRef || "TXN-1024"}</strong></div>
            <div><span>Payment Status</span><strong className="pv-green-text">Paid</strong></div>
          </div>
          <button type="button" className="pv-primary-btn" onClick={onBackToPlan}>
            Back to Plan
          </button>
        </div>
      </div>
    );
  }

  // Checkout Screen
  if (checkoutTxnId && activeTxn) {
    const isPending = activeTxn.paymentStatus === "Payment Pending";
    const isFailed = activeTxn.paymentStatus === "Payment Failed";
    return (
      <div className="pv-shell">
        <header className="pv-sticky-header">
          <button type="button" className="pv-back-btn" onClick={() => setCheckoutTxnId("")} aria-label="Back">‹</button>
          <strong>Checkout</strong>
          <span />
        </header>
        <div className="pv-intro">
          <p className="pv-eyebrow">INTEGRATED PAYMENT GATEWAY</p>
          <h1>Pay AED {activeTxn.payableAmount.toFixed(2)}</h1>
          <p>{activeTxn.venueName} · Merchant Account Connected</p>
        </div>

        <div className="pv-chip-row">
          {(["Card", "Apple Pay", "Google Pay"] as const).map((m) => (
            <button
              key={m}
              type="button"
              className={paymentMethod === m ? "active" : ""}
              onClick={() => setPaymentMethod(m)}
            >
              {m === "Card" ? "Credit/Debit Card" : m}
            </button>
          ))}
        </div>

        <div className="pv-card">
          <div className="pv-pos-row"><span>Method</span><strong>{paymentMethod === "Card" ? "Visa •••• 4242 (Demo)" : `${paymentMethod} (Demo)`}</strong></div>
          <div className="pv-pos-row"><span>Original Bill</span><strong>AED {activeTxn.originalAmount.toFixed(2)}</strong></div>
          <div className="pv-pos-row"><span>Meetvoy Discount (10%)</span><strong className="pv-green-text">−AED {activeTxn.discountAmount.toFixed(2)}</strong></div>
          <div className="pv-pos-row total"><span>Total Payable</span><strong>AED {activeTxn.payableAmount.toFixed(2)}</strong></div>
        </div>

        {isFailed && (
          <p className="pv-error" role="alert">Payment failed. You can retry below.</p>
        )}
        {isPending && (
          <p className="pv-notice-banner" role="status">
            Payment is pending confirmation. Duplicate attempts are disabled until resolved.
          </p>
        )}

        <div className="pv-sim-gateway">
          <p className="pv-eyebrow">PROTOTYPE GATEWAY SIMULATION</p>
          <button
            type="button"
            className="pv-primary-btn"
            onClick={() => {
              const paidAt = new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
              setState((old) => ({
                ...old,
                transactions: old.transactions.map((t) =>
                  t.id === activeTxn.id
                    ? { ...t, paymentStatus: "Paid", paymentMethod, transactionRef: "TXN-1024", paidAt }
                    : t
                ),
              }));
              onNotify(`Paid AED ${activeTxn.payableAmount.toFixed(2)} at ${activeTxn.venueName} (Saved AED ${activeTxn.discountAmount.toFixed(2)}).`);
            }}
          >
            Simulate Successful Payment
          </button>
          <button
            type="button"
            className="pv-danger-outline-btn"
            disabled={isPending}
            onClick={() => {
              setState((old) => ({
                ...old,
                transactions: old.transactions.map((t) =>
                  t.id === activeTxn.id ? { ...t, paymentStatus: "Payment Failed", paymentMethod } : t
                ),
              }));
            }}
          >
            Simulate Failed Payment
          </button>
          <button
            type="button"
            className="pv-outline-btn"
            onClick={() => {
              setState((old) => ({
                ...old,
                transactions: old.transactions.map((t) =>
                  t.id === activeTxn.id
                    ? { ...t, paymentStatus: isPending ? "Not Started" : "Payment Pending", paymentMethod }
                    : t
                ),
              }));
            }}
          >
            {isPending ? "Reset Pending State" : "Simulate Pending Payment"}
          </button>
        </div>
      </div>
    );
  }

  // Direct Bill Payment Screen
  return (
    <div className="pv-shell">
      <header className="pv-sticky-header">
        <button type="button" className="pv-back-btn" onClick={onBackToPlan} aria-label="Back">‹</button>
        <strong>Pay at Partner Venue</strong>
        <span />
      </header>

      <div className="pv-intro">
        <p className="pv-eyebrow">10% MEETVOY DISCOUNT</p>
        <h1>{venue.name}</h1>
        <p>{venue.location}</p>
      </div>

      <div className="pv-form">
        <label className="pv-field">
          Enter Your Original Bill Amount (AED)
          <KeyboardInput
            type="number"
            inputMode="decimal"
            value={amountStr}
            onChange={(e) => setAmountStr(e.target.value)}
            placeholder="200.00"
          />
        </label>
      </div>

      <div className="pv-discount-box">
        <div><span>Original Bill Amount</span><strong>AED {preview.original.toFixed(2)}</strong></div>
        <div><span>Meetvoy Discount (10%)</span><strong className="pv-green-text">−AED {preview.discount.toFixed(2)}</strong></div>
        <div className="total"><span>Final Payable Amount</span><strong>AED {preview.payable.toFixed(2)}</strong></div>
      </div>

      <p className="pv-subtle-note">
        <LockClosedIcon /> Please ensure that the amount entered matches your original venue bill or the portion of the bill you are paying.
      </p>

      {screenNode && createPortal(
        <div className="pv-dock">
          {error && <p className="pv-error" role="alert">{error}</p>}
          <button type="button" className="pv-primary-btn" onClick={proceedToCheckout}>
            Proceed to Payment – AED {preview.payable.toFixed(2)}
          </button>
          <button type="button" className="pv-outline-btn" onClick={onBackToPlan}>
            Cancel
          </button>
        </div>,
        screenNode
      )}
    </div>
  );
}
