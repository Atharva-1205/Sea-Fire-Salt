import { useMemo, useRef, useState } from 'react';
import { ChevronDown, RefreshCw, Search, X } from 'lucide-react';
import { buildMenuSections, resolveMenuPhoto } from '../lib/menuCatalogUtils';
import { useSyncedPublicMenu } from '../lib/useSyncedPublicMenu';
import type { MenuCatalogItem } from '../types/order';
import { DietIndicator, MenuDishCard } from './order/MenuDishCard';
import { DishDetailModal } from './order/DishDetailModal';
import '../pages/TableOrderPage.css';

export function SyncedPublicMenu() {
  const { menu, loading, error, refreshMenu } = useSyncedPublicMenu('public', true);
  const [search, setSearch] = useState('');
  const [dietFilter, setDietFilter] = useState('ALL');
  const [activeCategoryKey, setActiveCategoryKey] = useState('ALL');
  const [openCategories, setOpenCategories] = useState<Record<string, boolean>>({});
  const [openSubAccordions, setOpenSubAccordions] = useState<Record<string, boolean>>({});
  const [manualFilterCollapsed, setManualFilterCollapsed] = useState<Record<string, boolean>>({});

  const [detailItem, setDetailItem] = useState<MenuCatalogItem | null>(null);
  const [detailVariantId, setDetailVariantId] = useState('');

  const sectionRefs = useRef<Record<string, HTMLElement | null>>({});
  const topRef = useRef<HTMLDivElement | null>(null);

  const hasActiveFilter = search.trim().length > 0 || dietFilter !== 'ALL';
  const totalMenuItems = useMemo(
    () => (menu?.categories || []).reduce((sum, cat) => sum + (cat.items?.length || 0), 0),
    [menu]
  );

  const { dynamicSections, sidebarCategories } = useMemo(
    () => buildMenuSections(menu?.categories || [], { search, dietFilter }),
    [menu, search, dietFilter]
  );

  const toggleCategoryAccordion = (key: string) => {
    if (hasActiveFilter) {
      setManualFilterCollapsed((prev) => ({ ...prev, [key]: !prev[key] }));
      return;
    }
    setOpenCategories((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const toggleSubAccordion = (subKey: string) => {
    if (hasActiveFilter) {
      const filterKey = `sub:${subKey}`;
      setManualFilterCollapsed((prev) => ({ ...prev, [filterKey]: !prev[filterKey] }));
      return;
    }
    setOpenSubAccordions((prev) => ({ ...prev, [subKey]: !prev[subKey] }));
  };

  const handleSelectCategory = (key: string) => {
    setActiveCategoryKey(key);
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const behavior = prefersReduced ? 'auto' : 'smooth';

    if (key === 'ALL') {
      topRef.current?.scrollIntoView({ behavior, block: 'start' });
      return;
    }

    if (hasActiveFilter) {
      setManualFilterCollapsed((prev) => (prev[key] ? { ...prev, [key]: false } : prev));
    } else {
      setOpenCategories((prev) => (prev[key] ? prev : { ...prev, [key]: true }));
    }

    window.requestAnimationFrame(() => {
      sectionRefs.current[key]?.scrollIntoView({ behavior, block: 'start' });
    });
  };

  const openDetailModal = (item: MenuCatalogItem) => {
    const defVar = item.variants.find((v) => v.isDefault) || item.variants[0] || null;
    setDetailVariantId(defVar?.id || '');
    setDetailItem(item);
  };

  return (
    <section
      className="menu-live-section"
      aria-labelledby="live-menu-heading"
      ref={topRef}
    >
      <div className="container">
        <div className="menu-live-header">
          <span className="menu-live-header__eyebrow">Live Kitchen &amp; Bar Catalogue</span>
          <h2 id="live-menu-heading" className="menu-live-header__title">
            Dishes, Pricing &amp; Daily Availability
          </h2>
          <p className="menu-live-header__sub">
            Updated directly from our kitchen &amp; bar with live pricing and dish details.
          </p>
        </div>

        {loading && !menu ? (
          <div className="menu-live-state">
            <div className="ord-spinner" />
            <p className="ord-loading__label">Loading live kitchen &amp; bar menu...</p>
          </div>
        ) : error && !menu ? (
          <div className="ord-error-card" style={{ marginTop: '1.5rem' }}>
            <h3 className="ord-error-card__title">Live Menu Temporarily Unavailable</h3>
            <p className="ord-error-card__sub">{error}</p>
            <div className="ord-modal__actions">
              <button
                type="button"
                className="ord-btn ord-btn--outline"
                onClick={() => {
                  void refreshMenu({ forceFresh: true });
                }}
              >
                <RefreshCw size={15} />
                <span>Retry</span>
              </button>
            </div>
          </div>
        ) : totalMenuItems === 0 ? (
          <div className="ord-empty-results" style={{ marginTop: '1.5rem' }}>
            <p>Our kitchen &amp; bar menu is currently being refreshed. Please check back shortly.</p>
          </div>
        ) : (
          <div className="ord-layout menu-live-layout">
            <div className="ord-mobile-cats" role="tablist" aria-label="Menu Categories">
              {sidebarCategories.map(({ key, label, icon: Icon }) => {
                const isActive = activeCategoryKey === key;
                return (
                  <button
                    key={key}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => handleSelectCategory(key)}
                    className={`ord-mobile-chip ${isActive ? 'is-active' : ''}`}
                  >
                    <Icon size={14} strokeWidth={1.7} aria-hidden="true" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>

            <div className="ord-center">
              <div className="ord-toolbar">
                <div className="ord-search-wrap">
                  <Search size={16} strokeWidth={1.75} className="ord-search-icon" aria-hidden="true" />
                  <input
                    type="search"
                    className="ord-search-input"
                    value={search}
                    onChange={(e) => {
                      setSearch(e.target.value);
                      setManualFilterCollapsed({});
                    }}
                    placeholder="Search dishes, ingredients or drinks..."
                    aria-label="Search live menu"
                  />
                  {search && (
                    <button
                      type="button"
                      className="ord-search-clear"
                      onClick={() => {
                        setSearch('');
                        setManualFilterCollapsed({});
                      }}
                      aria-label="Clear search"
                    >
                      <X size={15} />
                    </button>
                  )}
                </div>

                <div className="ord-filter-chips" role="group" aria-label="Dietary Filters">
                  {[
                    { k: 'ALL', label: 'All' },
                    { k: 'VEG', label: 'Veg', diet: 'VEG' },
                    { k: 'NON_VEG', label: 'Non-Veg', diet: 'NON_VEG' },
                    { k: 'CHEF', label: "Chef's Special" },
                  ].map((chip) => (
                    <button
                      key={chip.k}
                      type="button"
                      aria-pressed={dietFilter === chip.k}
                      onClick={() => {
                        setDietFilter(chip.k);
                        setManualFilterCollapsed({});
                      }}
                      className={`ord-filter-chip ${dietFilter === chip.k ? 'is-active' : ''}`}
                    >
                      {chip.diet && <DietIndicator diet={chip.diet} decorative />}
                      <span>{chip.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {dynamicSections.length === 0 ? (
                <div className="ord-empty-results">
                  <p>No dishes match your current search or filter.</p>
                  <button
                    type="button"
                    className="ord-btn ord-btn--outline"
                    onClick={() => {
                      setSearch('');
                      setDietFilter('ALL');
                    }}
                  >
                    Reset Filters
                  </button>
                </div>
              ) : (
                <div className="ord-sections">
                  {dynamicSections.map((sec) => {
                    const renderDishCard = (item: MenuCatalogItem) => (
                      <MenuDishCard
                        key={item.id}
                        item={item}
                        readOnly
                        showDescription
                        imgSrc={resolveMenuPhoto(item.imageUrl, item.name)}
                        onOpenDetail={openDetailModal}
                      />
                    );

                    const renderCategoryCards = (items: MenuCatalogItem[]) => {
                      const photoItems = items.filter((item) =>
                        Boolean(resolveMenuPhoto(item.imageUrl, item.name))
                      );
                      const textOnlyItems = items.filter(
                        (item) => !resolveMenuPhoto(item.imageUrl, item.name)
                      );

                      return (
                        <>
                          {photoItems.length > 0 && (
                            <div className="ord-grid">{photoItems.map(renderDishCard)}</div>
                          )}
                          {textOnlyItems.length > 0 && (
                            <div
                              className={`ord-grid ord-grid--compact ${
                                photoItems.length > 0 ? 'has-photo-group-above' : ''
                              }`}
                            >
                              {textOnlyItems.map(renderDishCard)}
                            </div>
                          )}
                        </>
                      );
                    };

                    const isOpen = hasActiveFilter
                      ? !manualFilterCollapsed[sec.key]
                      : openCategories[sec.key] ?? false;
                    const panelId = `live-panel-${sec.key}`;
                    const countLabel = sec.isDrink
                      ? sec.totalCount === 1
                        ? 'drink'
                        : 'drinks'
                      : sec.totalCount === 1
                        ? 'dish'
                        : 'dishes';

                    return (
                      <section
                        key={sec.key}
                        ref={(el) => {
                          sectionRefs.current[sec.key] = el;
                        }}
                        className={`ord-section ${sec.isDrink ? 'ord-section--drinks' : ''} ${
                          isOpen ? 'is-open' : 'is-collapsed'
                        }`}
                      >
                        <button
                          type="button"
                          aria-expanded={isOpen}
                          aria-controls={panelId}
                          onClick={() => toggleCategoryAccordion(sec.key)}
                          className="ord-section__head"
                        >
                          <div className="ord-section__heading-col">
                            <h3 className="ord-section__title">{sec.label}</h3>
                            {sec.subCategories.length > 1 && (
                              <p className="ord-section__sub">
                                {sec.subCategories.map((sub) => sub.label).join(' · ')}
                              </p>
                            )}
                          </div>
                          <span className="ord-section__meta">
                            <span className="ord-section__count">
                              {sec.totalCount} {countLabel}
                            </span>
                            <ChevronDown
                              size={18}
                              strokeWidth={1.75}
                              className={`ord-section__chevron ${isOpen ? 'is-open' : ''}`}
                              aria-hidden="true"
                            />
                          </span>
                        </button>

                        {isOpen && (
                          <div id={panelId} className="ord-section__panel">
                            {sec.isDrink
                              ? sec.subCategories.map((sub) => {
                                  const isSubOpen = hasActiveFilter
                                    ? !manualFilterCollapsed[`sub:${sub.key}`]
                                    : Boolean(openSubAccordions[sub.key]);
                                  const subPanelId = `live-subpanel-${sub.key}`;
                                  const subUnit = sub.items.length === 1 ? 'drink' : 'drinks';

                                  return (
                                    <div
                                      key={sub.key}
                                      className={`ord-subacc ${
                                        isSubOpen ? 'is-open' : 'is-collapsed'
                                      }`}
                                    >
                                      <button
                                        type="button"
                                        aria-expanded={isSubOpen}
                                        aria-controls={subPanelId}
                                        onClick={() => toggleSubAccordion(sub.key)}
                                        className="ord-subacc__head"
                                      >
                                        <h4 className="ord-subcat__title">{sub.label}</h4>
                                        <span className="ord-section__meta">
                                          <span className="ord-subcat__count">
                                            {sub.items.length} {subUnit}
                                          </span>
                                          <ChevronDown
                                            size={16}
                                            strokeWidth={1.75}
                                            className={`ord-section__chevron ${
                                              isSubOpen ? 'is-open' : ''
                                            }`}
                                            aria-hidden="true"
                                          />
                                        </span>
                                      </button>

                                      {isSubOpen && (
                                        <div id={subPanelId} className="ord-subacc__panel">
                                          {renderCategoryCards(sub.items)}
                                        </div>
                                      )}
                                    </div>
                                  );
                                })
                              : sec.subCategories.map((sub) => (
                                  <div key={sub.key} className="ord-subcat">
                                    {sec.subCategories.length > 1 && (
                                      <div className="ord-subcat__head">
                                        <h4 className="ord-subcat__title">{sub.label}</h4>
                                        <span className="ord-subcat__count">{sub.items.length}</span>
                                      </div>
                                    )}
                                    {renderCategoryCards(sub.items)}
                                  </div>
                                ))}
                          </div>
                        )}
                      </section>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      <DishDetailModal
        item={detailItem}
        readOnly
        imgSrc={detailItem ? resolveMenuPhoto(detailItem.imageUrl, detailItem.name) : null}
        variantId={detailVariantId}
        addonIds={[]}
        qty={1}
        notes=""
        onSelectVariant={setDetailVariantId}
        onToggleAddon={() => undefined}
        onChangeQty={() => undefined}
        onChangeNotes={() => undefined}
        onAddToCart={() => undefined}
        onClose={() => setDetailItem(null)}
      />
    </section>
  );
}

