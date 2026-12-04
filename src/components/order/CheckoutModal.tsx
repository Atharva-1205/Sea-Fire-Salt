import { QrCode, Send, X } from 'lucide-react';
import { formatInr } from '../../lib/orderApi';
import type { CartSummary, CustomerContact, TableMenuPayload } from '../../types/order';

interface CheckoutModalProps {
  isOpen: boolean;
  effectiveBrowseMode: boolean;
  isSharedSession?: boolean;
  tableData: TableMenuPayload;
  verifiedContact: CustomerContact | null;
  cartSummary: CartSummary;
  guestLabel: string;
  orderNotes: string;
  tableCodeInput: string;
  submittingOrder: boolean;
  onChangeGuestLabel: (value: string) => void;
  onChangeOrderNotes: (value: string) => void;
  onChangeTableCode: (value: string) => void;
  onNavigateToTable: () => void;
  onSubmitOrder: () => void;
  onClose: () => void;
}

export function CheckoutModal({
  isOpen,
  effectiveBrowseMode,
  isSharedSession = false,
  tableData,
  verifiedContact,
  cartSummary,
  guestLabel,
  orderNotes,
  tableCodeInput,
  submittingOrder,
  onChangeGuestLabel,
  onChangeOrderNotes,
  onChangeTableCode,
  onNavigateToTable,
  onSubmitOrder,
  onClose,
}: CheckoutModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="ord-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ord-checkout-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="ord-modal ord-modal--compact">
        <div className="ord-modal__content">
          <div className="ord-modal__head">
            <div>
              <p className="ord-modal__eyebrow">
                {tableData?.table?.tableNumber
                  ? `Table ${tableData.table.tableNumber} · ${
                      isSharedSession ? 'Shared Cart Submission' : 'Checkout'
                    }`
                  : 'Dine-In Checkout'}
              </p>
              <h2 id="ord-checkout-title" className="ord-modal__title">
                {isSharedSession ? 'Submit Shared Table Order' : 'Confirm Your Order'}
              </h2>
            </div>
            <button
              type="button"
              className="ord-icon-btn"
              onClick={onClose}
              aria-label="Close checkout"
            >
              <X size={16} />
            </button>
          </div>

          <div className="ord-checkout-summary">
            <div className="ord-cart__row">
              <span>Items ({cartSummary.totalCount})</span>
              <span>{formatInr(cartSummary.subtotal)}</span>
            </div>
            <div className="ord-cart__row">
              <span>Applicable Taxes (GST)</span>
              <span>{formatInr(cartSummary.estTax)}</span>
            </div>
            <div className="ord-cart__grand">
              <span>Estimated Total</span>
              <span>{formatInr(cartSummary.total)}</span>
            </div>
          </div>

          {isSharedSession && (
            <p className="ord-checkout-note">
              Submitting converts the table&apos;s shared cart into an order for staff &amp; kitchen review. Your session remains open so everyone can add more rounds later.
            </p>
          )}

          <div className="ord-checkout-fields">
            {!isSharedSession && (
              <div className="ord-field">
                <label htmlFor="ord-guest-label">Your Name / Seat Note (Optional)</label>
                <input
                  id="ord-guest-label"
                  className="ord-input"
                  value={guestLabel}
                  onChange={(e) => onChangeGuestLabel(e.target.value)}
                  placeholder={verifiedContact?.name || 'e.g. Guest 2 / Window seat'}
                />
              </div>
            )}

            <div className="ord-field">
              <label htmlFor="ord-kitchen-notes">Kitchen Instructions (Optional)</label>
              <input
                id="ord-kitchen-notes"
                className="ord-input"
                value={orderNotes}
                onChange={(e) => onChangeOrderNotes(e.target.value)}
                placeholder="Serving sequence, allergies..."
              />
            </div>
          </div>

          {effectiveBrowseMode ? (
            <div className="ord-qr-prompt">
              <div className="ord-qr-prompt__head">
                <QrCode size={18} strokeWidth={1.75} className="ord-qr-prompt__icon" aria-hidden="true" />
                <p>
                  Seated at a table? Scan your table&apos;s QR code or enter your Table Number on the ordering lobby to send orders straight to the kitchen.
                </p>
              </div>
              <div className="ord-qr-prompt__row">
                <input
                  className="ord-input"
                  value={tableCodeInput}
                  onChange={(e) => onChangeTableCode(e.target.value)}
                  placeholder="Enter Table QR token (e.g. sfs_...)"
                />
                <button
                  type="button"
                  disabled={!tableCodeInput.trim()}
                  onClick={onNavigateToTable}
                  className="ord-btn ord-btn--primary"
                >
                  Open Table
                </button>
              </div>
            </div>
          ) : (
            <div className="ord-modal__actions">
              <button type="button" className="ord-btn ord-btn--outline" onClick={onClose}>
                Back
              </button>
              <button
                type="button"
                disabled={submittingOrder}
                onClick={onSubmitOrder}
                className="ord-btn ord-btn--primary"
              >
                <Send size={15} />
                <span>
                  {submittingOrder
                    ? 'Sending to Kitchen...'
                    : `Send Order · Table ${tableData?.table?.tableNumber}`}
                </span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
