import { Minus, Plus, Sparkles, X } from 'lucide-react';
import { formatInr } from '../../lib/orderApi';
import type { MenuCatalogItem } from '../../types/order';
import { DietIndicator } from './MenuDishCard';

interface DishDetailModalProps {
  item: MenuCatalogItem | null;
  imgSrc: string | null;
  readOnly?: boolean;
  variantId: string;
  addonIds: string[];
  qty: number;
  notes: string;
  onSelectVariant: (variantId: string) => void;
  onToggleAddon: (addonId: string) => void;
  onChangeQty: (qty: number) => void;
  onChangeNotes: (notes: string) => void;
  onAddToCart: () => void;
  onClose: () => void;
}

export function DishDetailModal({
  item,
  imgSrc,
  readOnly = false,
  variantId,
  addonIds,
  qty,
  notes,
  onSelectVariant,
  onToggleAddon,
  onChangeQty,
  onChangeNotes,
  onAddToCart,
  onClose,
}: DishDetailModalProps) {
  if (!item) return null;

  const selectedVariant = item.variants.find((v) => v.id === variantId) || null;
  const basePrice = selectedVariant ? selectedVariant.price : item.basePrice;
  const addonsPrice = item.addons
    .filter((a) => addonIds.includes(a.id))
    .reduce((sum, a) => sum + a.price, 0);
  const lineTotal = (basePrice + addonsPrice) * qty;

  return (
    <div
      className="ord-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ord-dish-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="ord-modal">
        {imgSrc && (
          <div className="ord-modal__media">
            <img src={imgSrc} alt={item.name} />
            <button
              type="button"
              className="ord-modal__close ord-modal__close--over-img"
              onClick={onClose}
              aria-label="Close dish details"
            >
              <X size={18} />
            </button>
          </div>
        )}

        <div className="ord-modal__content">
          <div className="ord-modal__head">
            <div className="ord-modal__title-group">
              <div className="ord-modal__badges">
                <DietIndicator diet={item.dietType} />
                {item.isChefSpecial && (
                  <span className="ord-card__badge ord-card__badge--inline">
                    <Sparkles size={11} strokeWidth={1.8} aria-hidden="true" />
                    <span>Chef&apos;s Special</span>
                  </span>
                )}
              </div>
              <h2 id="ord-dish-modal-title" className="ord-modal__title">
                {item.name}
              </h2>
            </div>

                {!imgSrc && (
                  <button
                    type="button"
                    className="ord-icon-btn"
                    onClick={onClose}
                    aria-label="Close dish details"
                  >
                    <X size={16} />
                  </button>
                )}
              </div>

              {item.isAvailable === false && (
                <p className="ord-card__unavail-text" style={{ marginBottom: '0.5rem' }}>
                  Currently Unavailable
                </p>
              )}

          {item.description && (
            <p className="ord-modal__desc">{item.description}</p>
          )}

          {item.variants.length > 0 && (
            <div className="ord-modal__group">
              <p className="ord-modal__group-label">Select Portion / Variant</p>
              <div className="ord-option-grid">
                {item.variants.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => onSelectVariant(v.id)}
                    className={`ord-option-btn ${variantId === v.id ? 'is-selected' : ''}`}
                  >
                    <span>{v.name}</span>
                    <span className="ord-option-btn__price">{formatInr(v.price)}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {item.addons.length > 0 && (
            <div className="ord-modal__group">
              <p className="ord-modal__group-label">Add-ons &amp; Preparation</p>
              <div className="ord-option-grid">
                {item.addons.map((a) => {
                  const checked = addonIds.includes(a.id);
                  return (
                    <label
                      key={a.id}
                      className={`ord-option-btn ${checked ? 'is-selected' : ''}`}
                    >
                      <span className="ord-option-btn__check">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => onToggleAddon(a.id)}
                        />
                        <span>{a.name}</span>
                      </span>
                      {a.price > 0 && (
                        <span className="ord-option-btn__price">+{formatInr(a.price)}</span>
                      )}
                    </label>
                  );
                })}
              </div>
            </div>
          )}

          {!readOnly && (
            <>
              <div className="ord-modal__row">
                <div className="ord-field">
                  <label>Quantity</label>
                  <div className="ord-stepper ord-stepper--lg">
                    <button
                      type="button"
                      className="ord-stepper__btn"
                      onClick={() => onChangeQty(Math.max(1, qty - 1))}
                      aria-label="Decrease quantity"
                    >
                      <Minus size={14} />
                    </button>
                    <span className="ord-stepper__val">{qty}</span>
                    <button
                      type="button"
                      className="ord-stepper__btn"
                      onClick={() => onChangeQty(Math.min(50, qty + 1))}
                      aria-label="Increase quantity"
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                </div>

                <div className="ord-field">
                  <label htmlFor="ord-dish-note">Special Instructions</label>
                  <input
                    id="ord-dish-note"
                    className="ord-input"
                    value={notes}
                    onChange={(e) => onChangeNotes(e.target.value)}
                    placeholder="Less spicy, no garlic..."
                  />
                </div>
              </div>

              <div className="ord-modal__actions">
                <button type="button" className="ord-btn ord-btn--outline" onClick={onClose}>
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={item.isAvailable === false}
                  className="ord-btn ord-btn--primary"
                  onClick={onAddToCart}
                >
                  <span>Add to Order</span>
                  {!item.isApc && <span>· {formatInr(lineTotal)}</span>}
                </button>
              </div>
            </>
          )}

          {readOnly && (
            <div className="ord-modal__actions">
              <button type="button" className="ord-btn ord-btn--outline" onClick={onClose}>
                Close
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
