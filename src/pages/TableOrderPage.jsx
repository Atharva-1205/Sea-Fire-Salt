import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  CheckCircle2,
  ChefHat,
  ChevronDown,
  ChevronUp,
  Clock,
  Minus,
  Plus,
  RefreshCw,
  Search,
  Send,
  ShoppingBag,
  Sparkles,
  Trash2,
  UserCheck,
  X,
} from 'lucide-react';
import { formatInr, QrApiError, qrApiRequest } from '../lib/orderApi';
import './TableOrderPage.css';

const ASSET_PHOTOS = import.meta.glob('../assets/photos/*', {
  eager: true,
  import: 'default',
});

const PHOTO_BY_NAME = Object.fromEntries(
  Object.entries(ASSET_PHOTOS).map(([fullPath, modUrl]) => [
    fullPath.split('/').pop(),
    modUrl,
  ])
);

function resolveMenuPhoto(imageUrl) {
  if (!imageUrl) return null;
  const filename = imageUrl.split('/').pop();
  return PHOTO_BY_NAME[filename] || imageUrl;
}

const MENU_SECTIONS = [
  {
    key: 'soups-starters',
    label: 'Soups and Starters',
    slugs: ['soups-and-starters', 'vegetarian-starters', 'non-vegetarian-starters'],
  },
  {
    key: 'mains',
    label: 'Mains',
    slugs: ['seafood-specialities', 'vegetarian-main-course', 'non-vegetarian-main-course'],
  },
  {
    key: 'biryani-thali-rice',
    label: 'Biryani, Thali & Rice',
    slugs: ['biryani-thali-and-rice'],
  },
  {
    key: 'dal-sides-bread',
    label: 'Dal, Sides & Bread',
    slugs: ['dal-and-sides', 'indian-breads'],
  },
  {
    key: 'desserts',
    label: 'Desserts',
    slugs: ['desserts'],
  },
  {
    key: 'drinks',
    label: 'Drinks & Bar',
    slugs: [
      'cocktails-liit-sangria',
      'whiskey-scotch-single-malt',
      'beer-and-breezers',
      'wines-and-sparkling',
      'vodka-gin-tequila-rum',
    ],
  },
];

const STATUS_META = {
  DRAFT: { label: 'Received', step: 1 },
  CONFIRMED: { label: 'Confirmed', step: 1 },
  KOT_SENT: { label: 'Sent to Kitchen', step: 1 },
  ACCEPTED: { label: 'Accepted', step: 2 },
  PREPARING: { label: 'Preparing', step: 3 },
  PARTIALLY_READY: { label: 'Partially Ready', step: 3 },
  READY: { label: 'Ready to Serve', step: 4 },
  SERVED: { label: 'Served', step: 5 },
  COMPLETED: { label: 'Completed', step: 5 },
  CANCELLED: { label: 'Cancelled', step: 0 },
};

function DietIndicator({ diet }) {
  const isVeg = diet === 'VEG' || diet === 'VEGAN';
  const isBoth = diet === 'BOTH';
  return (
    <span
      className={`sfs-qr-diet ${
        isVeg ? 'sfs-qr-diet--veg' : isBoth ? 'sfs-qr-diet--both' : 'sfs-qr-diet--nonveg'
      }`}
      title={diet}
    >
      <span className="sfs-qr-diet__dot" />
    </span>
  );
}

function getStorageKey(tableToken) {
  return `sfs_web_order_refs:${tableToken}`;
}

export function TableOrderPage({ isPublicBrowse = false }) {
  const { tableToken } = useParams();
  const navigate = useNavigate();
  const effectiveBrowseMode = isPublicBrowse || !tableToken;
  const [tableCodeInput, setTableCodeInput] = useState('');

  const [tableData, setTableData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [toast, setToast] = useState(null);

  // Customer Check-In state (required once per dining session)
  const [contactForm, setContactForm] = useState({ name: '', email: '', phone: '' });
  const [verifiedContact, setVerifiedContact] = useState(null);
  const [contactSubmitting, setContactSubmitting] = useState(false);
  const [contactError, setContactError] = useState('');

  // Menu navigation state
  const [activeTab, setActiveTab] = useState('MENU');
  const [selectedSection, setSelectedSection] = useState('ALL');
  const [openSections, setOpenSections] = useState({ 'soups-starters': true });
  const [dietFilter, setDietFilter] = useState('ALL');
  const [search, setSearch] = useState('');

  // Dish customization modal
  const [customItem, setCustomItem] = useState(null);
  const [customVariantId, setCustomVariantId] = useState('');
  const [customAddonIds, setCustomAddonIds] = useState([]);
  const [customQty, setCustomQty] = useState(1);
  const [customNotes, setCustomNotes] = useState('');

  // Cart & order notes
  const [cart, setCart] = useState([]);
  const [guestLabel, setGuestLabel] = useState('');
  const [orderNotes, setOrderNotes] = useState('');
  const [submittingOrder, setSubmittingOrder] = useState(false);

  // Device-scoped submitted orders & status tracking
  const [orderRefs, setOrderRefs] = useState(() => {
    if (!tableToken) return [];
    try {
      const raw = localStorage.getItem(getStorageKey(tableToken));
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [trackedOrders, setTrackedOrders] = useState([]);
  const [closedNotice, setClosedNotice] = useState(false);

  const showToast = useCallback((tone, message) => {
    setToast({ tone, message });
    setTimeout(() => {
      setToast((curr) => (curr?.message === message ? null : curr));
    }, 4000);
  }, []);

  // Ensure hidden /order/:tableToken route uses noindex/nofollow meta and clean title
  useEffect(() => {
    const prevTitle = document.title;
    if (effectiveBrowseMode) {
      document.title = 'Order Menu | SEA.FIRE.SALT.';
      return () => {
        document.title = prevTitle;
      };
    }

    let meta = document.querySelector('meta[name="robots"]');
    const createdMeta = !meta;
    if (!meta) {
      meta = document.createElement('meta');
      meta.setAttribute('name', 'robots');
      document.head.appendChild(meta);
    }
    const prevContent = meta.getAttribute('content');
    meta.setAttribute('content', 'noindex, nofollow');
    document.title = tableData?.table?.tableNumber
      ? `Table ${tableData.table.tableNumber} Ordering | SEA.FIRE.SALT.`
      : 'Table Self-Ordering | SEA.FIRE.SALT.';

    return () => {
      document.title = prevTitle;
      if (createdMeta) {
        meta.remove();
      } else if (prevContent !== null) {
        meta.setAttribute('content', prevContent);
      } else {
        meta.removeAttribute('content');
      }
    };
  }, [effectiveBrowseMode, tableData?.table?.tableNumber]);

  const fetchTableState = useCallback(async () => {
    try {
      if (effectiveBrowseMode) {
        const res = await qrApiRequest('/api/v1/qr/menu');
        setTableData({
          canOrder: true,
          isBrowseOnly: true,
          table: null,
          sessionState: {
            hasActiveSession: false,
            sessionStatus: null,
            canOrder: true,
            requiresContactInfo: false,
            guestCount: null,
          },
          menu: res.menu,
        });
        setLoadError('');
        return;
      }

      const res = await qrApiRequest(`/api/v1/qr/tables/${encodeURIComponent(tableToken)}`);
      setTableData(res);
      setLoadError('');
    } catch (err) {
      setLoadError(
        err instanceof QrApiError
          ? err.message
          : 'Unable to validate this table QR code.'
      );
    } finally {
      setLoading(false);
    }
  }, [effectiveBrowseMode, tableToken]);

  useEffect(() => {
    setLoading(true);
    void fetchTableState();
    if (effectiveBrowseMode) return;
    const timer = setInterval(() => {
      void fetchTableState();
    }, 10000);
    return () => clearInterval(timer);
  }, [effectiveBrowseMode, fetchTableState]);

  const persistRefs = useCallback(
    (refs) => {
      setOrderRefs(refs);
      if (!tableToken) return;
      try {
        localStorage.setItem(getStorageKey(tableToken), JSON.stringify(refs));
      } catch {
        // ignore storage quota errors
      }
    },
    [tableToken]
  );

  const refreshTrackedOrders = useCallback(
    async (refs) => {
      if (!tableToken || refs.length === 0) {
        setTrackedOrders([]);
        return;
      }
      const nextValid = [];
      const loaded = [];
      let sawClosed = false;

      for (const ref of refs) {
        try {
          const res = await qrApiRequest(
            `/api/v1/qr/tables/${encodeURIComponent(tableToken)}/orders/${encodeURIComponent(
              ref.orderNumber
            )}`,
            { headers: { 'X-Order-Token': ref.trackingToken } }
          );
          loaded.push(res.order);
          nextValid.push(ref);
        } catch (err) {
          if (err instanceof QrApiError && err.code === 'SESSION_CLOSED') {
            sawClosed = true;
          }
        }
      }

      if (sawClosed) setClosedNotice(true);
      if (nextValid.length !== refs.length) {
        persistRefs(nextValid);
      }
      setTrackedOrders(loaded);
    },
    [persistRefs, tableToken]
  );

  useEffect(() => {
    void refreshTrackedOrders(orderRefs);
    if (orderRefs.length === 0) return;
    const timer = setInterval(() => {
      void refreshTrackedOrders(orderRefs);
    }, 6000);
    return () => clearInterval(timer);
  }, [orderRefs, refreshTrackedOrders]);

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    if (!tableToken) return;
    setContactError('');
    setContactSubmitting(true);
    try {
      await qrApiRequest(`/api/v1/qr/tables/${encodeURIComponent(tableToken)}/contact`, {
        method: 'POST',
        body: JSON.stringify({
          customer: {
            name: contactForm.name.trim(),
            email: contactForm.email.trim(),
            phone: contactForm.phone.trim(),
          },
        }),
      });
      setVerifiedContact({
        name: contactForm.name.trim(),
        email: contactForm.email.trim(),
        phone: contactForm.phone.trim(),
      });
      setClosedNotice(false);
      await fetchTableState();
      showToast('success', 'Table check-in verified. You can now add dishes to your order.');
    } catch (err) {
      setContactError(
        err instanceof QrApiError
          ? err.message
          : 'Please enter a valid name, email address, and mobile number.'
      );
    } finally {
      setContactSubmitting(false);
    }
  };

  const openCustomizeModal = (item) => {
    if (!item.isAvailable) return;
    const defVar = item.variants.find((v) => v.isDefault) || item.variants[0] || null;
    setCustomItem(item);
    setCustomVariantId(defVar?.id || '');
    setCustomAddonIds([]);
    setCustomQty(1);
    setCustomNotes('');
  };

  const handleAddToCart = () => {
    if (!customItem) return;
    const variant = customItem.variants.find((v) => v.id === customVariantId) || null;
    const addons = customItem.addons.filter((a) => customAddonIds.includes(a.id));
    const addonKey = addons.map((a) => a.id).sort().join(',');
    const key = `${customItem.id}:${variant?.id || 'base'}:${addonKey}:${customNotes.trim()}`;

    setCart((prev) => {
      const idx = prev.findIndex((c) => c.key === key);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: next[idx].quantity + customQty };
        return next;
      }
      return [
        ...prev,
        {
          key,
          item: customItem,
          variant,
          addons,
          quantity: customQty,
          notes: customNotes.trim(),
        },
      ];
    });

    showToast('success', `Added ${customQty}× ${customItem.name} to cart.`);
    setCustomItem(null);
  };

  const handlePlaceOrder = async () => {
    if (!tableToken || cart.length === 0) return;
    const needsContact = Boolean(tableData?.sessionState?.requiresContactInfo);
    const customerPayload = needsContact
      ? verifiedContact || {
          name: contactForm.name.trim(),
          email: contactForm.email.trim(),
          phone: contactForm.phone.trim(),
        }
      : undefined;

    setSubmittingOrder(true);
    try {
      const res = await qrApiRequest(
        `/api/v1/qr/tables/${encodeURIComponent(tableToken)}/orders`,
        {
          method: 'POST',
          body: JSON.stringify({
            ...(customerPayload ? { customer: customerPayload } : {}),
            guestLabel: guestLabel.trim() || customerPayload?.name || undefined,
            notes: orderNotes.trim() || undefined,
            items: cart.map((c) => ({
              menuItemId: c.item.id,
              variantId: c.variant?.id || null,
              addonIds: c.addons.map((a) => a.id),
              quantity: c.quantity,
              notes: c.notes || null,
            })),
          }),
        }
      );

      setCart([]);
      setOrderNotes('');
      setVerifiedContact(null);
      setClosedNotice(false);

      const nextRefs = [
        { orderNumber: res.order.orderNumber, trackingToken: res.trackingToken },
        ...orderRefs.filter((r) => r.orderNumber !== res.order.orderNumber),
      ];
      persistRefs(nextRefs);
      setTrackedOrders((prev) => [
        res.order,
        ...prev.filter((o) => o.orderNumber !== res.order.orderNumber),
      ]);
      setActiveTab('ORDERS');
      await fetchTableState();
      showToast('success', `Order ${res.order.orderNumber} sent straight to the kitchen!`);
    } catch (err) {
      const msg =
        err instanceof QrApiError ? err.message : 'Unable to submit order. Please try again.';
      showToast('error', msg);
    } finally {
      setSubmittingOrder(false);
    }
  };

  const groupedSections = useMemo(() => {
    const categories = tableData?.menu?.categories || [];
    const q = search.trim().toLowerCase();

    const filterItems = (items) =>
      items.filter((item) => {
        if (dietFilter === 'VEG' && item.dietType !== 'VEG' && item.dietType !== 'VEGAN') {
          return false;
        }
        if (
          dietFilter === 'NON_VEG' &&
          item.dietType !== 'NON_VEG' &&
          item.dietType !== 'BOTH'
        ) {
          return false;
        }
        if (dietFilter === 'CHEF' && !item.isChefSpecial) {
          return false;
        }
        if (q) {
          return (
            item.name.toLowerCase().includes(q) ||
            (item.description || '').toLowerCase().includes(q)
          );
        }
        return true;
      });

    const catBySlug = new Map(categories.map((c) => [c.slug, c]));
    const assignedSlugs = new Set();

    const sections = MENU_SECTIONS.map((sec) => {
      const subCategories = [];
      for (const slug of sec.slugs) {
        const cat = catBySlug.get(slug);
        if (!cat) continue;
        assignedSlugs.add(slug);
        const matched = filterItems(cat.items);
        if (matched.length > 0) {
          subCategories.push({ id: cat.id, name: cat.name, items: matched });
        }
      }
      const totalCount = subCategories.reduce((s, sc) => s + sc.items.length, 0);
      return {
        key: sec.key,
        label: sec.label,
        subCategories,
        totalCount,
      };
    });

    const unmapped = categories.filter((c) => !assignedSlugs.has(c.slug));
    if (unmapped.length > 0) {
      const extraSubs = unmapped
        .map((cat) => ({ id: cat.id, name: cat.name, items: filterItems(cat.items) }))
        .filter((sc) => sc.items.length > 0);
      if (extraSubs.length > 0) {
        sections.push({
          key: 'more-specials',
          label: 'More Specialties',
          subCategories: extraSubs,
          totalCount: extraSubs.reduce((s, sc) => s + sc.items.length, 0),
        });
      }
    }

    return sections.filter(
      (sec) => sec.totalCount > 0 && (selectedSection === 'ALL' || sec.key === selectedSection)
    );
  }, [tableData, selectedSection, dietFilter, search]);

  const toggleSectionOpen = (key) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const allVisibleOpen =
    groupedSections.length > 0 &&
    groupedSections.every((sec) => Boolean(openSections[sec.key]));

  const toggleAllSections = () => {
    const nextState = !allVisibleOpen;
    const map = {};
    for (const sec of groupedSections) {
      map[sec.key] = nextState;
    }
    setOpenSections((prev) => ({ ...prev, ...map }));
  };

  const cartSummary = useMemo(() => {
    let totalCount = 0;
    let subtotal = 0;
    let estTax = 0;
    for (const c of cart) {
      const base = c.variant ? c.variant.price : c.item.basePrice;
      const addonsSum = c.addons.reduce((s, a) => s + a.price, 0);
      const lineSub = (base + addonsSum) * c.quantity;
      totalCount += c.quantity;
      subtotal += lineSub;
      estTax += lineSub * (c.item.taxRatePercent / 100);
    }
    return {
      totalCount,
      subtotal,
      estTax,
      total: subtotal + estTax,
    };
  }, [cart]);

  if (loading) {
    return (
      <div className={`sfs-qr-page ${effectiveBrowseMode ? 'sfs-qr-page--with-navbar' : ''}`}>
        <div className="sfs-qr-main">
          <div className="sfs-qr-card" style={{ textAlign: 'center', marginTop: '3rem' }}>
            <p className="sfs-qr-checkin__title">
              {effectiveBrowseMode ? 'Loading Live Menu...' : 'Identifying Your Table...'}
            </p>
            <p className="sfs-qr-checkin__sub">
              Connecting securely to SEA.FIRE.SALT. Live Kitchen &amp; Bar.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (loadError || !tableData) {
    return (
      <div className={`sfs-qr-page ${effectiveBrowseMode ? 'sfs-qr-page--with-navbar' : ''}`}>
        <header className="sfs-qr-header">
          <div className="sfs-qr-header__inner">
            <p className="sfs-qr-wordmark">SEA.FIRE.SALT.</p>
            <p className="sfs-qr-table-meta">Live Kitchen &amp; Bar · Table Ordering</p>
          </div>
        </header>
        <div className="sfs-qr-main">
          <div className="sfs-qr-card sfs-qr-checkin">
            <h1 className="sfs-qr-checkin__title">Invalid Table QR Code</h1>
            <p className="sfs-qr-checkin__sub">
              {loadError || 'This table QR link is inactive or no longer valid.'}
            </p>
            <div style={{ marginTop: '1rem' }}>
              <button
                type="button"
                className="sfs-qr-btn sfs-qr-btn--outline"
                onClick={() => {
                  setLoading(true);
                  void fetchTableState();
                }}
              >
                <RefreshCw size={15} />
                Retry Verification
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const requiresContact = Boolean(
    tableData.sessionState?.requiresContactInfo && !verifiedContact
  );

  return (
    <div className={`sfs-qr-page ${effectiveBrowseMode ? 'sfs-qr-page--with-navbar' : ''}`}>
      {toast && (
        <div
          className={`sfs-qr-toast ${
            toast.tone === 'error' ? 'sfs-qr-toast--error' : 'sfs-qr-toast--success'
          }`}
          role="status"
        >
          <span>{toast.message}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            style={{ background: 'transparent', border: 0, color: 'inherit' }}
            aria-label="Close notification"
          >
            <X size={15} />
          </button>
        </div>
      )}

      {/* Header */}
      {effectiveBrowseMode ? (
        <section className="sfs-qr-browse-banner">
          <div className="sfs-qr-browse-banner__inner">
            <div>
              <p className="eyebrow">Live Kitchen &amp; Bar Catalog</p>
              <h1 className="sfs-qr-browse-banner__title">Explore Dishes &amp; Build Order</h1>
              <p className="sfs-qr-browse-banner__sub">
                Live menu synchronized directly with SEA.FIRE.SALT. kitchen, pricing, variants, and availability.
              </p>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button
                type="button"
                onClick={() => setActiveTab('MENU')}
                className={`sfs-qr-btn ${
                  activeTab === 'MENU' ? 'sfs-qr-btn--plum' : 'sfs-qr-btn--outline'
                }`}
              >
                Menu
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('CART')}
                className={`sfs-qr-btn ${
                  activeTab === 'CART' ? 'sfs-qr-btn--plum' : 'sfs-qr-btn--outline'
                }`}
              >
                Cart ({cartSummary.totalCount})
              </button>
            </div>
          </div>
        </section>
      ) : (
        <header className="sfs-qr-header">
          <div className="sfs-qr-header__inner">
            <div className="sfs-qr-brand-row">
              <div>
                <p className="sfs-qr-wordmark">SEA.FIRE.SALT.</p>
                <p className="sfs-qr-table-meta">
                  Table {tableData.table.tableNumber} · {tableData.table.label} (
                  {tableData.table.floorName})
                </p>
              </div>
              {tableData.sessionState?.hasActiveSession && (
                <span className="sfs-qr-pill-badge">Active Table Session</span>
              )}
            </div>

            {tableData.canOrder && !requiresContact && (
              <div className="sfs-qr-tabs">
                <button
                  type="button"
                  onClick={() => setActiveTab('MENU')}
                  className={`sfs-qr-tab ${activeTab === 'MENU' ? 'is-active' : ''}`}
                >
                  Menu
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('CART')}
                  className={`sfs-qr-tab ${activeTab === 'CART' ? 'is-active' : ''}`}
                >
                  Cart ({cartSummary.totalCount})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('ORDERS')}
                  className={`sfs-qr-tab ${activeTab === 'ORDERS' ? 'is-active' : ''}`}
                >
                  My Orders ({trackedOrders.length})
                </button>
              </div>
            )}
          </div>
        </header>
      )}

      <main className="sfs-qr-main">
        {closedNotice && (
          <div className="sfs-qr-alert sfs-qr-alert--success">
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
              <CheckCircle2 size={16} />
              Your previous dining session has been completed and closed. Thank you!
            </span>
            <button
              type="button"
              onClick={() => setClosedNotice(false)}
              style={{ border: 0, background: 'transparent', color: 'inherit' }}
            >
              <X size={15} />
            </button>
          </div>
        )}

        {/* TABLE INELIGIBLE FOR NEW ORDERS */}
        {!tableData.canOrder ? (
          <div style={{ display: 'grid', gap: '1.25rem' }}>
            <div className="sfs-qr-card sfs-qr-alert--warning">
              <p style={{ fontWeight: 700, fontSize: '0.95rem' }}>
                Ordering Currently Paused for Table {tableData.table.tableNumber}
              </p>
              <p style={{ marginTop: '0.35rem', fontSize: '0.82rem' }}>
                {tableData.reason ||
                  'Please speak with your steward if you would like to add more items.'}
              </p>
            </div>
            {trackedOrders.length > 0 && (
              <CustomerOrderTracker
                orders={trackedOrders}
                onRefresh={() => void refreshTrackedOrders(orderRefs)}
              />
            )}
          </div>
        ) : requiresContact ? (
          /* ONCE-PER-SESSION CUSTOMER CONTACT FORM */
          <section className="sfs-qr-card sfs-qr-checkin">
            <div className="sfs-qr-checkin__head">
              <div className="sfs-qr-checkin__icon">
                <UserCheck size={20} />
              </div>
              <div>
                <h1 className="sfs-qr-checkin__title">
                  Welcome to Table {tableData.table.tableNumber}
                </h1>
                <p className="sfs-qr-checkin__sub">
                  Enter your contact information once to open ordering for your entire table.
                  Other guests scanning this QR code will not be asked again.
                </p>
              </div>
            </div>

            {contactError && (
              <div className="sfs-qr-alert sfs-qr-alert--error">{contactError}</div>
            )}

            <form className="sfs-qr-form" onSubmit={handleContactSubmit}>
              <div className="sfs-qr-field">
                <label htmlFor="sfs-guest-name">
                  Full Name <span>*</span>
                </label>
                <input
                  id="sfs-guest-name"
                  className="sfs-qr-input"
                  required
                  minLength={2}
                  value={contactForm.name}
                  onChange={(e) => setContactForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="e.g. Aarav Sharma"
                />
              </div>

              <div className="sfs-qr-field">
                <label htmlFor="sfs-guest-email">
                  Email Address <span>*</span>
                </label>
                <input
                  id="sfs-guest-email"
                  type="email"
                  className="sfs-qr-input"
                  required
                  value={contactForm.email}
                  onChange={(e) => setContactForm((f) => ({ ...f, email: e.target.value }))}
                  placeholder="e.g. aarav@example.com"
                />
              </div>

              <div className="sfs-qr-field">
                <label htmlFor="sfs-guest-phone">
                  Phone Number <span>*</span>
                </label>
                <input
                  id="sfs-guest-phone"
                  type="tel"
                  className="sfs-qr-input"
                  required
                  value={contactForm.phone}
                  onChange={(e) => setContactForm((f) => ({ ...f, phone: e.target.value }))}
                  placeholder="e.g. +91 98765 43210"
                />
              </div>

              <button
                type="submit"
                className="sfs-qr-btn sfs-qr-btn--plum sfs-qr-btn--full"
                disabled={contactSubmitting}
              >
                {contactSubmitting ? 'Validating...' : 'Continue to Menu'}
              </button>
            </form>
          </section>
        ) : activeTab === 'ORDERS' ? (
          <CustomerOrderTracker
            orders={trackedOrders}
            onRefresh={() => void refreshTrackedOrders(orderRefs)}
            onOrderMore={() => setActiveTab('MENU')}
          />
        ) : (
          <div className="sfs-qr-workspace">
            {/* MENU SECTION */}
            <section className={activeTab === 'CART' ? 'sfs-qr-hide-mobile' : ''}>
              <div className="sfs-qr-card" style={{ marginBottom: '0.9rem', padding: '0.85rem' }}>
                <div className="sfs-qr-filter-bar" style={{ marginBottom: 0 }}>
                  <div className="sfs-qr-search-wrap">
                    <Search size={16} className="sfs-qr-search-icon" />
                    <input
                      className="sfs-qr-input sfs-qr-search-input"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search dishes, seafood, cocktails, whiskey..."
                    />
                    {search && (
                      <button
                        type="button"
                        className="sfs-qr-search-clear"
                        onClick={() => setSearch('')}
                        aria-label="Clear search"
                      >
                        <X size={15} />
                      </button>
                    )}
                  </div>

                  <div className="sfs-qr-diet-pills">
                    {[
                      { k: 'ALL', label: 'All' },
                      { k: 'VEG', label: 'Veg' },
                      { k: 'NON_VEG', label: 'Non-Veg' },
                      { k: 'CHEF', label: 'Chef Special' },
                    ].map((d) => (
                      <button
                        key={d.k}
                        type="button"
                        onClick={() => setDietFilter(d.k)}
                        className={`sfs-qr-chip ${dietFilter === d.k ? 'is-active' : ''}`}
                      >
                        {d.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="sfs-qr-section-controls">
                <select
                  aria-label="Filter by menu section"
                  className="sfs-qr-section-select"
                  value={selectedSection}
                  onChange={(e) => {
                    const nextKey = e.target.value;
                    setSelectedSection(nextKey);
                    if (nextKey !== 'ALL') {
                      setOpenSections((prev) => ({ ...prev, [nextKey]: true }));
                    }
                  }}
                >
                  <option value="ALL">All Menu Sections</option>
                  {MENU_SECTIONS.map((sec) => (
                    <option key={sec.key} value={sec.key}>
                      {sec.label}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={toggleAllSections}
                  className="sfs-qr-btn sfs-qr-btn--outline"
                  style={{ padding: '0.45rem 0.85rem', fontSize: '0.76rem' }}
                >
                  {allVisibleOpen ? 'Collapse All Sections' : 'Expand All Sections'}
                </button>
              </div>

              {groupedSections.length === 0 ? (
                <div className="sfs-qr-card" style={{ textAlign: 'center', fontSize: '0.84rem' }}>
                  No menu items match this filter. Try clearing your search.
                </div>
              ) : (
                <div className="sfs-qr-sections">
                  {groupedSections.map((sec) => {
                    const isAutoExpanded =
                      Boolean(search.trim()) ||
                      dietFilter !== 'ALL' ||
                      selectedSection !== 'ALL';
                    const isOpen = isAutoExpanded || Boolean(openSections[sec.key]);

                    return (
                      <section key={sec.key} className="sfs-qr-section-card">
                        <button
                          type="button"
                          aria-expanded={isOpen}
                          onClick={() => toggleSectionOpen(sec.key)}
                          className={`sfs-qr-section-btn ${isOpen ? 'is-open' : ''}`}
                        >
                          <div>
                            <h2 className="sfs-qr-section-title">{sec.label}</h2>
                            <p className="sfs-qr-section-sub">
                              {sec.subCategories.map((sc) => sc.name).join(' · ')}
                            </p>
                          </div>
                          <div className="sfs-qr-section-right">
                            <span className="sfs-qr-section-count">
                              {sec.totalCount}{' '}
                              {sec.key === 'drinks'
                                ? sec.totalCount === 1
                                  ? 'drink'
                                  : 'drinks'
                                : sec.totalCount === 1
                                ? 'dish'
                                : 'dishes'}
                            </span>
                            {isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                          </div>
                        </button>

                        {isOpen && (
                          <div className="sfs-qr-section-body">
                            {sec.subCategories.map((sub) => (
                              <div key={sub.id}>
                                {sec.subCategories.length > 1 && (
                                  <div className="sfs-qr-subcat-title">
                                    <span>{sub.name}</span>
                                    <span style={{ fontSize: '0.75rem', fontWeight: 500, color: 'var(--charcoal-muted)' }}>
                                      {sub.items.length}
                                    </span>
                                  </div>
                                )}
                                <div className="sfs-qr-menu-grid">
                                  {sub.items.map((item) => {
                                    const defVar =
                                      item.variants.find((v) => v.isDefault) ||
                                      item.variants[0] ||
                                      null;
                                    const price = defVar ? defVar.price : item.basePrice;
                                    const imgSrc = resolveMenuPhoto(item.imageUrl);

                                    return (
                                      <article
                                        key={item.id}
                                        className={`sfs-qr-dish ${
                                          !item.isAvailable ? 'is-unavailable' : ''
                                        }`}
                                      >
                                        {imgSrc && (
                                          <div className="sfs-qr-dish__media">
                                            <img src={imgSrc} alt={item.name} loading="lazy" />
                                            {item.isChefSpecial && (
                                              <span className="sfs-qr-dish__special">
                                                <Sparkles size={11} />
                                                Chef&apos;s Special
                                              </span>
                                            )}
                                          </div>
                                        )}

                                        <div className="sfs-qr-dish__body">
                                          <div>
                                            <div className="sfs-qr-dish__top">
                                              <div className="sfs-qr-dish__title-wrap">
                                                <DietIndicator diet={item.dietType} />
                                                <h3 className="sfs-qr-dish__title">{item.name}</h3>
                                              </div>
                                              <span className="sfs-qr-dish__price">
                                                {item.isApc
                                                  ? 'APC'
                                                  : item.variants.length > 0
                                                  ? `${formatInr(price)}+`
                                                  : formatInr(price)}
                                              </span>
                                            </div>
                                            {item.description && (
                                              <p className="sfs-qr-dish__desc">
                                                {item.description}
                                              </p>
                                            )}
                                          </div>

                                          <div className="sfs-qr-dish__foot">
                                            <span
                                              className={`sfs-qr-avail ${
                                                item.isAvailable
                                                  ? 'sfs-qr-avail--ok'
                                                  : 'sfs-qr-avail--out'
                                              }`}
                                            >
                                              {item.isAvailable
                                                ? item.variants.length > 0
                                                  ? `${item.variants.length} Variants`
                                                  : 'Available'
                                                : 'Currently Unavailable'}
                                            </span>
                                            <button
                                              type="button"
                                              disabled={!item.isAvailable}
                                              onClick={() => openCustomizeModal(item)}
                                              className={`sfs-qr-btn ${
                                                item.isAvailable
                                                  ? 'sfs-qr-btn--forest'
                                                  : 'sfs-qr-btn--outline'
                                              }`}
                                              style={{
                                                padding: '0.45rem 0.85rem',
                                                fontSize: '0.78rem',
                                              }}
                                            >
                                              <Plus size={14} />
                                              {item.isAvailable ? 'Add' : 'Unavailable'}
                                            </button>
                                          </div>
                                        </div>
                                      </article>
                                    );
                                  })}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </section>
                    );
                  })}
                </div>
              )}
            </section>

            {/* CART & CHECKOUT SECTION */}
            <aside className={activeTab === 'CART' ? '' : 'sfs-qr-hide-mobile'}>
              <div className="sfs-qr-card sfs-qr-cart">
                <div className="sfs-qr-cart__head">
                  <h2 className="sfs-qr-cart__title">
                    <ShoppingBag size={18} />
                    Table Cart ({cartSummary.totalCount})
                  </h2>
                  {cart.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setCart([])}
                      style={{
                        border: 0,
                        background: 'transparent',
                        color: '#b91c1c',
                        fontSize: '0.76rem',
                        fontWeight: 600,
                      }}
                    >
                      Clear
                    </button>
                  )}
                </div>

                {verifiedContact && (
                  <p
                    style={{
                      marginTop: '0.65rem',
                      fontSize: '0.75rem',
                      color: 'var(--forest)',
                      fontWeight: 600,
                    }}
                  >
                    Host Guest: {verifiedContact.name} ({verifiedContact.phone})
                  </p>
                )}

                <div className="sfs-qr-field" style={{ marginTop: '0.75rem' }}>
                  <label htmlFor="sfs-seat-label">Your Name / Seat Note (Optional)</label>
                  <input
                    id="sfs-seat-label"
                    className="sfs-qr-input"
                    value={guestLabel}
                    onChange={(e) => setGuestLabel(e.target.value)}
                    placeholder={verifiedContact?.name || 'e.g. Guest 2 / Drinks'}
                  />
                </div>

                <div className="sfs-qr-cart__items">
                  {cart.length === 0 ? (
                    <p
                      style={{
                        textAlign: 'center',
                        padding: '1.25rem 0',
                        fontSize: '0.8rem',
                        color: 'var(--charcoal-subtle)',
                      }}
                    >
                      Your cart is empty. Select dishes from the menu to start ordering.
                    </p>
                  ) : (
                    cart.map((c) => {
                      const base = c.variant ? c.variant.price : c.item.basePrice;
                      const unit = base + c.addons.reduce((s, a) => s + a.price, 0);
                      return (
                        <div key={c.key} className="sfs-qr-cart-line">
                          <div className="sfs-qr-cart-line__top">
                            <span>
                              {c.item.name}
                              {c.variant ? ` (${c.variant.name})` : ''}
                            </span>
                            <span>{formatInr(unit * c.quantity)}</span>
                          </div>
                          {c.addons.length > 0 && (
                            <p className="sfs-qr-cart-line__mod">
                              + {c.addons.map((a) => a.name).join(', ')}
                            </p>
                          )}
                          {c.notes && (
                            <p className="sfs-qr-cart-line__note">&ldquo;{c.notes}&rdquo;</p>
                          )}
                          <div className="sfs-qr-qty-row">
                            <button
                              type="button"
                              className="sfs-qr-icon-btn"
                              aria-label="Decrease quantity"
                              onClick={() =>
                                setCart((prev) =>
                                  prev
                                    .map((p) =>
                                      p.key === c.key
                                        ? { ...p, quantity: p.quantity - 1 }
                                        : p
                                    )
                                    .filter((p) => p.quantity > 0)
                                )
                              }
                            >
                              <Minus size={13} />
                            </button>
                            <span style={{ minWidth: '1.5rem', textAlign: 'center', fontWeight: 700 }}>
                              {c.quantity}
                            </span>
                            <button
                              type="button"
                              className="sfs-qr-icon-btn"
                              aria-label="Increase quantity"
                              onClick={() =>
                                setCart((prev) =>
                                  prev.map((p) =>
                                    p.key === c.key ? { ...p, quantity: p.quantity + 1 } : p
                                  )
                                )
                              }
                            >
                              <Plus size={13} />
                            </button>
                            <button
                              type="button"
                              className="sfs-qr-icon-btn"
                              style={{ color: '#b91c1c' }}
                              aria-label="Remove item"
                              onClick={() =>
                                setCart((prev) => prev.filter((p) => p.key !== c.key))
                              }
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                <div className="sfs-qr-field">
                  <label htmlFor="sfs-order-notes">Kitchen Instructions (Optional)</label>
                  <input
                    id="sfs-order-notes"
                    className="sfs-qr-input"
                    value={orderNotes}
                    onChange={(e) => setOrderNotes(e.target.value)}
                    placeholder="Serving sequence, allergies..."
                  />
                </div>

                <div className="sfs-qr-totals">
                  <div className="sfs-qr-totals__row">
                    <span>Subtotal</span>
                    <span>{formatInr(cartSummary.subtotal)}</span>
                  </div>
                  <div className="sfs-qr-totals__row">
                    <span>Estimated GST</span>
                    <span>{formatInr(cartSummary.estTax)}</span>
                  </div>
                  <div className="sfs-qr-totals__grand">
                    <span>Estimated Total</span>
                    <span>{formatInr(cartSummary.total)}</span>
                  </div>
                </div>

                {effectiveBrowseMode ? (
                  <div
                    style={{
                      display: 'grid',
                      gap: '0.6rem',
                      padding: '0.75rem',
                      borderRadius: 'var(--radius-sm)',
                      background: 'var(--ivory-soft)',
                      border: '1px solid var(--border-plum)',
                    }}
                  >
                    <p style={{ fontSize: '0.76rem', color: 'var(--charcoal-muted)', lineHeight: 1.45 }}>
                      Seated at a table? Scan the QR standee at your table or enter your Table QR code below to submit this order directly to the kitchen.
                    </p>
                    <div style={{ display: 'flex', gap: '0.45rem' }}>
                      <input
                        className="sfs-qr-input"
                        value={tableCodeInput}
                        onChange={(e) => setTableCodeInput(e.target.value)}
                        placeholder="Enter Table QR token (e.g. sfs_...)"
                        style={{ minHeight: '38px', fontSize: '0.78rem' }}
                      />
                      <button
                        type="button"
                        disabled={!tableCodeInput.trim()}
                        onClick={() => navigate(`/order/${encodeURIComponent(tableCodeInput.trim())}`)}
                        className="sfs-qr-btn sfs-qr-btn--plum"
                        style={{ whiteSpace: 'nowrap', padding: '0.45rem 0.75rem' }}
                      >
                        Go
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={cart.length === 0 || submittingOrder}
                    onClick={handlePlaceOrder}
                    className="sfs-qr-btn sfs-qr-btn--plum sfs-qr-btn--full"
                  >
                    <Send size={15} />
                    {submittingOrder
                      ? 'Sending to Kitchen...'
                      : `Place Order · Table ${tableData.table.tableNumber}`}
                  </button>
                )}
              </div>
            </aside>
          </div>
        )}
      </main>

      {/* Mobile Floating Cart Bar */}
      {tableData.canOrder &&
        !requiresContact &&
        activeTab === 'MENU' &&
        cartSummary.totalCount > 0 && (
          <div className="sfs-qr-sticky-bar">
            <button
              type="button"
              onClick={() => setActiveTab('CART')}
              className="sfs-qr-sticky-btn"
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
                <ShoppingBag size={17} />
                {cartSummary.totalCount} item{cartSummary.totalCount > 1 ? 's' : ''} in Cart
              </span>
              <span>{formatInr(cartSummary.total)} · Review →</span>
            </button>
          </div>
        )}

      {/* Dish Customization Modal */}
      {customItem && (
        <div
          className="sfs-qr-modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setCustomItem(null);
          }}
        >
          <div className="sfs-qr-modal">
            <div
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'space-between',
                gap: '0.75rem',
                paddingBottom: '0.75rem',
                borderBottom: '1px solid rgba(37,37,37,0.1)',
              }}
            >
              <div>
                <h2 style={{ fontSize: '1.35rem', color: 'var(--charcoal)' }}>
                  {customItem.name}
                </h2>
                {customItem.description && (
                  <p style={{ marginTop: '0.25rem', fontSize: '0.78rem', color: 'var(--charcoal-muted)' }}>
                    {customItem.description}
                  </p>
                )}
              </div>
              <button
                type="button"
                className="sfs-qr-icon-btn"
                onClick={() => setCustomItem(null)}
                aria-label="Close customize modal"
              >
                <X size={15} />
              </button>
            </div>

            {customItem.variants.length > 0 && (
              <div style={{ marginTop: '0.9rem' }}>
                <p style={{ fontSize: '0.8rem', fontWeight: 700 }}>Select Portion / Variant</p>
                <div className="sfs-qr-option-grid">
                  {customItem.variants.map((v) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setCustomVariantId(v.id)}
                      className={`sfs-qr-option-btn ${
                        customVariantId === v.id ? 'is-selected' : ''
                      }`}
                    >
                      <span>{v.name}</span>
                      <span>{formatInr(v.price)}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {customItem.addons.length > 0 && (
              <div style={{ marginTop: '0.9rem' }}>
                <p style={{ fontSize: '0.8rem', fontWeight: 700 }}>Add-ons & Preparation</p>
                <div className="sfs-qr-option-grid">
                  {customItem.addons.map((a) => {
                    const checked = customAddonIds.includes(a.id);
                    return (
                      <label
                        key={a.id}
                        className={`sfs-qr-option-btn ${checked ? 'is-selected' : ''}`}
                        style={{ cursor: 'pointer' }}
                      >
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() =>
                              setCustomAddonIds((prev) =>
                                checked ? prev.filter((id) => id !== a.id) : [...prev, a.id]
                              )
                            }
                          />
                          {a.name}
                        </span>
                        {a.price > 0 && <span>+{formatInr(a.price)}</span>}
                      </label>
                    );
                  })}
                </div>
              </div>
            )}

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '115px minmax(0, 1fr)',
                gap: '0.75rem',
                marginTop: '0.95rem',
              }}
            >
              <div className="sfs-qr-field">
                <label>Quantity</label>
                <div
                  className="sfs-qr-input"
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 0.45rem' }}
                >
                  <button
                    type="button"
                    className="sfs-qr-icon-btn"
                    style={{ width: 26, height: 26 }}
                    onClick={() => setCustomQty((q) => Math.max(1, q - 1))}
                  >
                    <Minus size={12} />
                  </button>
                  <span style={{ fontWeight: 700 }}>{customQty}</span>
                  <button
                    type="button"
                    className="sfs-qr-icon-btn"
                    style={{ width: 26, height: 26 }}
                    onClick={() => setCustomQty((q) => Math.min(50, q + 1))}
                  >
                    <Plus size={12} />
                  </button>
                </div>
              </div>
              <div className="sfs-qr-field">
                <label htmlFor="sfs-item-note">Special Instructions</label>
                <input
                  id="sfs-item-note"
                  className="sfs-qr-input"
                  value={customNotes}
                  onChange={(e) => setCustomNotes(e.target.value)}
                  placeholder="Less oil, no garlic..."
                />
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '1.1rem' }}>
              <button
                type="button"
                className="sfs-qr-btn sfs-qr-btn--outline"
                onClick={() => setCustomItem(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="sfs-qr-btn sfs-qr-btn--forest"
                onClick={handleAddToCart}
              >
                Add to Cart
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function CustomerOrderTracker({ orders, onRefresh, onOrderMore }) {
  return (
    <section>
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '0.75rem',
          marginBottom: '1rem',
        }}
      >
        <div>
          <h2
            style={{
              fontFamily: 'var(--font-serif)',
              fontSize: '1.5rem',
              color: 'var(--charcoal)',
              display: 'flex',
              alignItems: 'center',
              gap: '0.45rem',
            }}
          >
            <ChefHat size={20} color="#501744" />
            Your Order Confirmation &amp; Status
          </h2>
          <p style={{ fontSize: '0.78rem', color: 'var(--charcoal-muted)' }}>
            Live kitchen progress for orders submitted from this device.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button
            type="button"
            className="sfs-qr-btn sfs-qr-btn--outline"
            onClick={onRefresh}
            style={{ padding: '0.45rem 0.85rem', fontSize: '0.78rem' }}
          >
            <RefreshCw size={14} />
            Refresh
          </button>
          {onOrderMore && (
            <button
              type="button"
              className="sfs-qr-btn sfs-qr-btn--forest"
              onClick={onOrderMore}
              style={{ padding: '0.45rem 0.85rem', fontSize: '0.78rem' }}
            >
              Order More Dishes
            </button>
          )}
        </div>
      </div>

      {orders.length === 0 ? (
        <div className="sfs-qr-card" style={{ textAlign: 'center', fontSize: '0.84rem' }}>
          No active orders submitted from this device yet.
        </div>
      ) : (
        <div className="sfs-qr-orders-grid">
          {orders.map((ord) => {
            const meta = STATUS_META[ord.status] || { label: ord.status, step: 1 };
            return (
              <article key={ord.orderNumber} className="sfs-qr-card">
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    paddingBottom: '0.65rem',
                    borderBottom: '1px solid rgba(37,37,37,0.1)',
                  }}
                >
                  <div>
                    <p style={{ fontWeight: 700, fontSize: '0.95rem' }}>{ord.orderNumber}</p>
                    <p
                      style={{
                        marginTop: '0.15rem',
                        fontSize: '0.76rem',
                        color: 'var(--charcoal-muted)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.35rem',
                      }}
                    >
                      <Clock size={12} />
                      Table {ord.tableNumber}
                      {ord.guestLabel ? ` · ${ord.guestLabel}` : ''}
                    </p>
                  </div>
                  <span
                    className="sfs-qr-pill-badge"
                    style={{ background: 'var(--plum-soft)', color: 'var(--plum)' }}
                  >
                    {meta.label}
                  </span>
                </div>

                {ord.status !== 'CANCELLED' && (
                  <div className="sfs-qr-steps">
                    {['Sent', 'Accepted', 'Preparing', 'Ready', 'Served'].map((label, idx) => (
                      <div
                        key={label}
                        className={`sfs-qr-step ${meta.step >= idx + 1 ? 'is-done' : ''}`}
                      >
                        <div className="sfs-qr-step-bar" />
                        <span>{label}</span>
                      </div>
                    ))}
                  </div>
                )}

                <ul style={{ display: 'grid', gap: '0.45rem', margin: '0.75rem 0', fontSize: '0.8rem' }}>
                  {ord.items.map((it, idx) => (
                    <li
                      key={idx}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        gap: '0.5rem',
                        borderBottom: '1px dashed rgba(37,37,37,0.1)',
                        paddingBottom: '0.35rem',
                      }}
                    >
                      <div>
                        <span style={{ fontWeight: 600 }}>
                          {it.quantity}× {it.name}
                          {it.variant ? ` (${it.variant})` : ''}
                        </span>
                        {it.modifiers?.length > 0 && (
                          <p style={{ fontSize: '0.72rem', color: 'var(--forest)' }}>
                            + {it.modifiers.map((m) => m.name).join(', ')}
                          </p>
                        )}
                        {it.notes && (
                          <p style={{ fontSize: '0.72rem', fontStyle: 'italic', color: 'var(--plum)' }}>
                            {it.notes}
                          </p>
                        )}
                      </div>
                      <span style={{ fontWeight: 600 }}>{formatInr(it.lineTotal)}</span>
                    </li>
                  ))}
                </ul>

                <div className="sfs-qr-totals" style={{ marginBottom: 0 }}>
                  <div className="sfs-qr-totals__row">
                    <span>Subtotal + Taxes</span>
                    <span>
                      {formatInr(ord.subtotal)} + {formatInr(ord.taxAmount)}
                    </span>
                  </div>
                  <div className="sfs-qr-totals__grand">
                    <span>Order Total</span>
                    <span style={{ color: 'var(--plum)' }}>{formatInr(ord.totalAmount)}</span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

