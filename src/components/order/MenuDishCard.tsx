import type { MouseEvent } from 'react';
import { Minus, Plus, Sparkles } from 'lucide-react';
import { formatInr } from '../../lib/orderApi';
import type { DietType, MenuCatalogItem } from '../../types/order';

interface DietIndicatorProps {
  diet?: DietType;
  decorative?: boolean;
}

export function DietIndicator({ diet, decorative = false }: DietIndicatorProps) {
  const isVeg = diet === 'VEG' || diet === 'VEGAN';
  const isBoth = diet === 'BOTH';
  return (
    <span
      className={`ord-diet ${
        isVeg ? 'ord-diet--veg' : isBoth ? 'ord-diet--both' : 'ord-diet--nonveg'
      }`}
      title={
        decorative
          ? undefined
          : isVeg
            ? 'Vegetarian'
            : isBoth
              ? 'Veg / Non-Veg Options'
              : 'Non-Vegetarian'
      }
      aria-hidden={decorative || undefined}
    >
      <span className="ord-diet__dot" />
    </span>
  );
}

interface MenuDishCardProps {
  item: MenuCatalogItem;
  imgSrc: string | null;
  cartQuantity?: number;
  readOnly?: boolean;
  showDescription?: boolean;
  onAddQuick?: (item: MenuCatalogItem) => void;
  onUpdateQuickQty?: (item: MenuCatalogItem, delta: number) => void;
  onOpenDetail?: (item: MenuCatalogItem) => void;
}

export function MenuDishCard({
  item,
  imgSrc,
  cartQuantity = 0,
  readOnly = false,
  showDescription = false,
  onAddQuick,
  onUpdateQuickQty,
  onOpenDetail,
}: MenuDishCardProps) {
  const hasCustomization = item.variants.length > 0 || item.addons.length > 0;
  const defVar = item.variants.find((v) => v.isDefault) || item.variants[0] || null;
  const displayPrice = defVar ? defVar.price : item.basePrice;

  const handleActionClick = (e: MouseEvent<HTMLElement>) => {
    e.stopPropagation();
    if (!item.isAvailable || readOnly) return;
    if (hasCustomization) {
      onOpenDetail?.(item);
    } else {
      onAddQuick?.(item);
    }
  };

  return (
    <article
      className={`ord-card ${!imgSrc ? 'ord-card--compact' : ''} ${
        !item.isAvailable ? 'is-unavailable' : ''
      }`}
      onClick={() => (item.isAvailable || readOnly) && onOpenDetail?.(item)}
    >
      {imgSrc ? (
        <div className="ord-card__media">
          <img src={imgSrc} alt={item.name} loading="lazy" decoding="async" />
          {item.isChefSpecial && (
            <span className="ord-card__badge">
              <Sparkles size={11} strokeWidth={1.8} aria-hidden="true" />
              <span>Chef&apos;s Special</span>
            </span>
          )}
          {!item.isAvailable && (
            <span className="ord-card__unavail-tag">Unavailable</span>
          )}
        </div>
      ) : (
        (item.isChefSpecial || !item.isAvailable) && (
          <div className="ord-card__top-tags">
            {item.isChefSpecial && (
              <span className="ord-card__badge ord-card__badge--inline">
                <Sparkles size={11} strokeWidth={1.8} aria-hidden="true" />
                <span>Chef&apos;s Special</span>
              </span>
            )}
            {!item.isAvailable && (
              <span className="ord-card__unavail-tag ord-card__unavail-tag--inline">
                Unavailable
              </span>
            )}
          </div>
        )
      )}

      <div className="ord-card__body">
        <div>
          <div className="ord-card__title-row">
            <DietIndicator diet={item.dietType} />
            <h3 className="ord-card__title">{item.name}</h3>
          </div>
          {showDescription && item.description ? (
            <p className="ord-card__desc">{item.description}</p>
          ) : null}
        </div>

        <div className="ord-card__footer">
          <div className="ord-card__price-col">
            <span className="ord-card__price">
              {item.isApc
                ? 'APC'
                : item.variants.length > 0
                  ? `${formatInr(displayPrice)}+`
                  : formatInr(displayPrice)}
            </span>
            {!item.isAvailable ? (
              <span className="ord-card__unavail-text">Currently Unavailable</span>
            ) : item.variants.length > 0 ? (
              <span className="ord-card__sub-meta">{item.variants.length} Options</span>
            ) : null}
          </div>

          {!readOnly && (
            <div
              className="ord-card__action"
              onClick={(e) => e.stopPropagation()}
            >
              {!item.isAvailable ? (
                <button
                  type="button"
                  disabled
                  className="ord-add-circle is-disabled"
                  aria-label={`${item.name} is unavailable`}
                >
                  <Plus size={16} strokeWidth={1.8} />
                </button>
              ) : !hasCustomization && cartQuantity > 0 ? (
                <div className="ord-stepper" role="group" aria-label={`Quantity for ${item.name}`}>
                  <button
                    type="button"
                    className="ord-stepper__btn"
                    onClick={() => onUpdateQuickQty?.(item, -1)}
                    aria-label={`Decrease quantity of ${item.name}`}
                  >
                    <Minus size={14} strokeWidth={2} />
                  </button>
                  <span className="ord-stepper__val">{cartQuantity}</span>
                  <button
                    type="button"
                    className="ord-stepper__btn"
                    onClick={() => onUpdateQuickQty?.(item, 1)}
                    aria-label={`Increase quantity of ${item.name}`}
                  >
                    <Plus size={14} strokeWidth={2} />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  className={`ord-add-circle ${cartQuantity > 0 ? 'has-items' : ''}`}
                  onClick={handleActionClick}
                  aria-label={
                    hasCustomization
                      ? `Customise and add ${item.name}`
                      : `Add ${item.name} to cart`
                  }
                >
                  {cartQuantity > 0 ? (
                    <span className="ord-add-circle__count">{cartQuantity}</span>
                  ) : (
                    <Plus size={16} strokeWidth={1.85} />
                  )}
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
