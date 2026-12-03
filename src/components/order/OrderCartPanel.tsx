import { ArrowRight, Minus, Plus, Store, Trash2, X } from 'lucide-react';
import { formatInr } from '../../lib/orderApi';
import type { CartEntry, CartSummary, CustomerContact, TableMenuPayload } from '../../types/order';

function EmptyClocheIcon() {
  return (
    <svg
      className="ord-cart__empty-icon"
      width="56"
      height="56"
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
    >
      <circle cx="32" cy="18" r="3" stroke="#C49A5C" strokeWidth="1.6" />
      <path
        d="M14 40 C 14 27, 22 21, 32 21 C 42 21, 50 27, 50 40"
        stroke="#C49A5C"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M10 44 H 54"
        stroke="#C49A5C"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M16 49 H 48"
        stroke="#E8E2DA"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

interface OrderCartPanelProps {
  cart: CartEntry[];
  cartSummary: CartSummary;
  tableData: TableMenuPayload;
  effectiveBrowseMode: boolean;
  verifiedContact: CustomerContact | null;
  onClearCart: () => void;
  onUpdateCartItemQty: (key: string, delta: number) => void;
  onRemoveCartItem: (key: string) => void;
  onProceedToCheckout: () => void;
  onCloseMobileSheet?: () => void;
  isMobileSheet?: boolean;
}

export function OrderCartPanel({
  cart,
  cartSummary,
  tableData,
  effectiveBrowseMode,
  verifiedContact,
  onClearCart,
  onUpdateCartItemQty,
  onRemoveCartItem,
  onProceedToCheckout,
  onCloseMobileSheet,
  isMobileSheet = false,
}: OrderCartPanelProps) {
  const tableBadgeText = tableData?.table?.tableNumber
    ? `Table ${tableData.table.tableNumber}`
    : 'Browse Mode';

  return (
    <div className={`ord-cart ${isMobileSheet ? 'ord-cart--sheet' : ''}`}>
      <div className="ord-cart__head">
        <div className="ord-cart__head-left">
          <Store size={17} strokeWidth={1.7} className="ord-cart__head-icon" aria-hidden="true" />
          <h2 className="ord-cart__title">
            {effectiveBrowseMode ? 'Your Order' : 'Table Order'}
          </h2>
        </div>

        <div className="ord-cart__head-right">
          <span className="ord-cart__table-badge">{tableBadgeText}</span>
          {isMobileSheet && (
            <button
              type="button"
              className="ord-icon-btn"
              onClick={onCloseMobileSheet}
              aria-label="Close cart"
            >
              <X size={16} />
            </button>
          )}
        </div>
      </div>

      {verifiedContact && (
        <p className="ord-cart__host">
          Guest: {verifiedContact.name} · {verifiedContact.phone}
        </p>
      )}

      {cart.length === 0 ? (
        <div className="ord-cart__empty">
          <EmptyClocheIcon />
          <p className="ord-cart__empty-title">Your cart is empty.</p>
          <p className="ord-cart__empty-sub">Add dishes to get started.</p>
        </div>
      ) : (
        <>
          <div className="ord-cart__list-header">
            <span>
              {cartSummary.totalCount} {cartSummary.totalCount === 1 ? 'item' : 'items'}
            </span>
            <button
              type="button"
              className="ord-cart__clear"
              onClick={onClearCart}
            >
              Clear all
            </button>
          </div>

          <ul className="ord-cart__list">
            {cart.map((c) => {
              const base = c.variant ? c.variant.price : c.item.basePrice;
              const unit = base + c.addons.reduce((s, a) => s + a.price, 0);
              return (
                <li key={c.key} className="ord-cart__item">
                  <div className="ord-cart__item-top">
                    <div className="ord-cart__item-info">
                      <p className="ord-cart__item-name">
                        {c.item.name}
                        {c.variant ? (
                          <span className="ord-cart__item-var"> · {c.variant.name}</span>
                        ) : null}
                      </p>
                      {c.addons.length > 0 && (
                        <p className="ord-cart__item-addons">
                          + {c.addons.map((a) => a.name).join(', ')}
                        </p>
                      )}
                      {c.notes && (
                        <p className="ord-cart__item-note">&ldquo;{c.notes}&rdquo;</p>
                      )}
                    </div>
                    <span className="ord-cart__item-price">
                      {formatInr(unit * c.quantity)}
                    </span>
                  </div>

                  <div className="ord-cart__item-controls">
                    <div className="ord-stepper ord-stepper--sm">
                      <button
                        type="button"
                        className="ord-stepper__btn"
                        aria-label={`Decrease ${c.item.name}`}
                        onClick={() => onUpdateCartItemQty(c.key, -1)}
                      >
                        <Minus size={13} strokeWidth={2} />
                      </button>
                      <span className="ord-stepper__val">{c.quantity}</span>
                      <button
                        type="button"
                        className="ord-stepper__btn"
                        aria-label={`Increase ${c.item.name}`}
                        onClick={() => onUpdateCartItemQty(c.key, 1)}
                      >
                        <Plus size={13} strokeWidth={2} />
                      </button>
                    </div>

                    <button
                      type="button"
                      className="ord-cart__remove"
                      onClick={() => onRemoveCartItem(c.key)}
                      aria-label={`Remove ${c.item.name} from cart`}
                    >
                      <Trash2 size={14} strokeWidth={1.7} />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>

          <div className="ord-cart__totals">
            <div className="ord-cart__row">
              <span>Subtotal</span>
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
        </>
      )}

      <button
        type="button"
        disabled={cart.length === 0}
        onClick={onProceedToCheckout}
        className="ord-btn ord-btn--primary ord-btn--full"
      >
        <span>Place Order</span>
        <ArrowRight size={15} strokeWidth={1.85} aria-hidden="true" />
      </button>
    </div>
  );
}
