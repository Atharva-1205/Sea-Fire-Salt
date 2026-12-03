import { type ComponentType, type FormEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowRight,
  CakeSlice,
  CheckCircle2,
  ChefHat,
  ChevronDown,
  Clock,
  Fish,
  LayoutGrid,
  Martini,
  RefreshCw,
  Search,
  ShoppingBag,
  Soup,
  UserCheck,
  Utensils,
  Wheat,
  X,
} from 'lucide-react';
import { formatInr, QrApiError, qrApiRequest } from '../lib/orderApi';
import { MENU_CATEGORIES } from '../data/menuData';
import { DRINKS_CATEGORIES } from '../data/drinksCatalog';
import { DISH_PHOTO_BY_NAME } from '../data/dishPhotoMap';
import type { KitchenMenuItem } from '../types/menu';
import type {
  CartEntry,
  CartSummary,
  CustomerContact,
  DietType,
  MenuCatalogCategory,
  MenuCatalogItem,
  OrderTrackingRef,
  RawDrinkItem,
  TableMenuPayload,
  TrackedOrder,
} from '../types/order';
import { DietIndicator, MenuDishCard } from '../components/order/MenuDishCard';
import { OrderCartPanel } from '../components/order/OrderCartPanel';
import { DishDetailModal } from '../components/order/DishDetailModal';
import { CheckoutModal } from '../components/order/CheckoutModal';
import headerFoodImg from '../assets/photos/paneer-tikka.jpg';
import './TableOrderPage.css';

interface SubCategorySection {
  key: string;
  label: string;
  items: MenuCatalogItem[];
}

interface MainMenuSectionGroup {
  key: string;
  label: string;
  icon: ComponentType<{ size?: number; strokeWidth?: number; className?: string; 'aria-hidden'?: boolean | 'true' | 'false' }>;
  slugs: string[];
  isDrink: boolean;
}

interface RenderedMenuSection {
  key: string;
  label: string;
  icon: MainMenuSectionGroup['icon'];
  isDrink: boolean;
  subCategories: SubCategorySection[];
  totalCount: number;
}

interface ToastState {
  tone: 'success' | 'error';
  message: string;
}

const ASSET_PHOTOS = import.meta.glob<string>('../assets/photos/**/*.{jpg,jpeg,png,webp}', {
  eager: true,
  import: 'default',
});

const PHOTO_BY_NAME: Record<string, string> = Object.fromEntries(
  Object.entries(ASSET_PHOTOS).map(([fullPath, modUrl]) => [
    fullPath.split('/').pop() || fullPath,
    modUrl,
  ])
);

function resolveMenuPhoto(imageUrl?: string | null, dishName = ''): string | null {
  const mappedDish = dishName ? matchDishPhoto(dishName) : null;
  if (mappedDish) return mappedDish;

  if (!imageUrl) return null;
  if (imageUrl.startsWith('data:') || imageUrl.startsWith('http')) {
    return imageUrl;
  }

  const filename = imageUrl.split('/').pop();
  if (filename && PHOTO_BY_NAME[filename]) {
    return PHOTO_BY_NAME[filename];
  }

  return imageUrl.startsWith('/') ? imageUrl : null;
}

function matchDishPhoto(name?: string | null): string | null {
  const filename = DISH_PHOTO_BY_NAME[String(name || '').trim().toLowerCase()];
  return filename ? PHOTO_BY_NAME[filename] || null : null;
}

const MAIN_MENU_GROUPS: MainMenuSectionGroup[] = [
  {
    key: 'soup-and-starters',
    label: 'Soup & Starters',
    icon: Soup,
    slugs: ['soups-and-starters', 'vegetarian-starters', 'non-vegetarian-starters'],
    isDrink: false,
  },
  {
    key: 'mains',
    label: 'Mains',
    icon: Fish,
    slugs: ['seafood-specialities', 'vegetarian-main-course', 'non-vegetarian-main-course'],
    isDrink: false,
  },
  {
    key: 'biryani-thali-and-rice-dal',
    label: 'Biryani, Thali & Rice Dal',
    icon: Utensils,
    slugs: ['biryani-thali-and-rice'],
    isDrink: false,
  },
  {
    key: 'sides-and-breads',
    label: 'Sides & Breads',
    icon: Wheat,
    slugs: ['dal-and-sides', 'indian-breads'],
    isDrink: false,
  },
  {
    key: 'desserts',
    label: 'Desserts',
    icon: CakeSlice,
    slugs: ['desserts'],
    isDrink: false,
  },
  {
    key: 'drinks-and-bar',
    label: 'Drinks & Bar',
    icon: Martini,
    slugs: [
      'cocktails-liit-sangria',
      'whiskey-scotch-single-malt',
      'beer-and-breezers',
      'wines-and-sparkling',
      'vodka-gin-tequila-rum',
      'beverages',
      'mocktails',
    ],
    isDrink: true,
  },
];

const BAR_CATEGORY_SLUGS = new Set([
  'cocktails-liit-sangria',
  'whiskey-scotch-single-malt',
  'beer-and-breezers',
  'wines-and-sparkling',
  'vodka-gin-tequila-rum',
  'beverages',
  'mocktails',
]);

function buildDrinksSubCategories(
  catBySlug: Map<string, MenuCatalogCategory>,
  filterItems: (items: MenuCatalogItem[]) => MenuCatalogItem[]
): SubCategorySection[] {
  const getItems = (slug: string): MenuCatalogItem[] => catBySlug.get(slug)?.items || [];

  const cocktails = getItems('cocktails-liit-sangria');
  const whiskeys = getItems('whiskey-scotch-single-malt');
  const beerAndBreezers = getItems('beer-and-breezers');
  const wines = getItems('wines-and-sparkling');
  const mixedSpirits = getItems('vodka-gin-tequila-rum');
  const extraBev = [...getItems('beverages'), ...getItems('mocktails')];

  const isBreezerItem = (item: MenuCatalogItem) =>
    /breezer/i.test(item.name || '') || /breezer/i.test(item.description || '');
  const descEquals = (item: MenuCatalogItem, ...labels: string[]) => {
    const d = String(item.description || '').trim().toLowerCase();
    return labels.some((lbl) => d === lbl);
  };

  const breezers = beerAndBreezers.filter(isBreezerItem);
  const beers = beerAndBreezers.filter((item) => !isBreezerItem(item));
  const vodkaGin = mixedSpirits.filter((item) => descEquals(item, 'vodka', 'gin'));
  const tequilaLiqueurs = mixedSpirits.filter((item) =>
    descEquals(item, 'tequila', 'liqueurs')
  );
  const rumBrandy = mixedSpirits.filter((item) => descEquals(item, 'rum', 'brandy'));
  const otherSpirits = mixedSpirits.filter(
    (item) => !descEquals(item, 'vodka', 'gin', 'tequila', 'liqueurs', 'rum', 'brandy')
  );

  return [
    { key: 'cocktails-liit-sangria', label: 'Cocktails, LIIT & Sangria', items: cocktails },
    { key: 'whiskey-scotch-single-malt', label: 'Whiskey, Scotch & Single Malt', items: whiskeys },
    { key: 'draught-and-bottled-beer', label: 'Draught & Bottled Beer', items: beers },
    { key: 'breezer-and-wines', label: 'Breezer & Wines', items: [...breezers, ...wines] },
    { key: 'vodka-and-gin', label: 'Vodka & Gin', items: vodkaGin },
    { key: 'tequila-and-liqueurs', label: 'Tequila & Liqueurs', items: tequilaLiqueurs },
    { key: 'rum-and-brandy', label: 'Rum & Brandy', items: rumBrandy },
    {
      key: 'other-bar-beverages',
      label: 'Beverages & Specials',
      items: [...otherSpirits, ...extraBev],
    },
  ]
    .map((bucket) => ({
      key: bucket.key,
      label: bucket.label,
      items: filterItems(bucket.items),
    }))
    .filter((bucket) => bucket.items.length > 0);
}

const STATUS_META: Record<string, { label: string; step: number }> = {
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

function getStorageKey(tableToken: string): string {
  return `sfs_web_order_refs:${tableToken}`;
}

function isDrinkFallbackItem(item: KitchenMenuItem | RawDrinkItem): item is RawDrinkItem {
  return Array.isArray((item as RawDrinkItem).variants);
}

function buildLocalMenuFallback(): { categories: MenuCatalogCategory[] } {
  const combinedCategories: Array<{
    id: string;
    slug: string;
    name: string;
    defaultImage: string | null;
    items: Array<KitchenMenuItem | RawDrinkItem>;
  }> = [
    ...MENU_CATEGORIES.map((cat) => ({
      id: cat.id,
      slug: cat.id,
      name: cat.label,
      defaultImage: null,
      items: cat.items,
    })),
    ...DRINKS_CATEGORIES.map((cat) => ({
      id: cat.slug,
      slug: cat.slug,
      name: cat.name,
      defaultImage: cat.defaultImage || null,
      items: cat.items,
    })),
  ];

  return {
    categories: combinedCategories.map((cat) => ({
      id: cat.id,
      slug: cat.slug,
      name: cat.name,
      items: cat.items.map((item, idx): MenuCatalogItem => {
        if (isDrinkFallbackItem(item)) {
          return {
            id: `${cat.slug}-${idx}`,
            name: item.name,
            description: item.description || '',
            dietType: item.dietType || 'VEG',
            isChefSpecial: Boolean(item.isChefSpecial),
            isAvailable: true,
            isApc: Boolean(item.isApc),
            basePrice: Number(item.basePrice ?? 0),
            taxRatePercent: 5,
            imageUrl: item.imageUrl || cat.defaultImage || matchDishPhoto(item.name),
            variants: item.variants.map((v, vIdx) => ({
              id: `${cat.slug}-${idx}-v${vIdx}`,
              name: v.name,
              price: Number(v.price),
              isDefault: Boolean(v.isDefault),
            })),
            addons: [],
          };
        }

        const rawPrice = String(item.price ?? '0').trim();
        const isApc = rawPrice.toUpperCase() === 'APC';
        const parts = isApc
          ? []
          : rawPrice
              .split('/')
              .map((p) => Number(p.replace(/[^0-9.]/g, '')))
              .filter((n) => Number.isFinite(n) && n > 0);

        const variants =
          parts.length > 1
            ? parts.map((val, vIdx) => ({
                id: `${cat.id}-${idx}-v${vIdx}`,
                name: `Option ${vIdx + 1}`,
                price: val,
                isDefault: vIdx === 0,
              }))
            : [];

        const dietType: DietType =
          item.diet === 'veg'
            ? 'VEG'
            : item.diet === 'both'
              ? 'BOTH'
              : 'NON_VEG';

        return {
          id: `${cat.id}-${idx}`,
          name: item.name,
          description: item.description || '',
          dietType,
          isChefSpecial: Boolean(item.isChefSpecial),
          isAvailable: true,
          isApc,
          basePrice: parts[0] ?? 0,
          taxRatePercent: 5,
          imageUrl: matchDishPhoto(item.name) || cat.defaultImage,
          variants,
          addons: [],
        };
      }),
    })),
  };
}

export function TableOrderPage({ isPublicBrowse = false }: { isPublicBrowse?: boolean }) {
  const { tableToken } = useParams<{ tableToken?: string }>();
  const navigate = useNavigate();
  const effectiveBrowseMode = isPublicBrowse || !tableToken;

  const [tableData, setTableData] = useState<TableMenuPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [toast, setToast] = useState<ToastState | null>(null);

  // Customer Check-In state (required once per QR dining session)
  const [contactForm, setContactForm] = useState({ name: '', email: '', phone: '' });
  const [verifiedContact, setVerifiedContact] = useState<CustomerContact | null>(null);
  const [contactSubmitting, setContactSubmitting] = useState(false);
  const [contactError, setContactError] = useState('');

  // Menu navigation, search & filters
  const [activeView, setActiveView] = useState<'MENU' | 'ORDERS'>('MENU'); // MENU | ORDERS (on active QR table)
  const [activeCategoryKey, setActiveCategoryKey] = useState('ALL');
  const [openCategories, setOpenCategories] = useState<Record<string, boolean>>({});
  const [openSubAccordions, setOpenSubAccordions] = useState<Record<string, boolean>>({});
  const [manualFilterCollapsed, setManualFilterCollapsed] = useState<Record<string, boolean>>({});
  const [dietFilter, setDietFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const sectionRefs = useRef<Record<string, HTMLElement | null>>({});
  const menuTopRef = useRef<HTMLDivElement | null>(null);

  // Dish customization modal
  const [customItem, setCustomItem] = useState<MenuCatalogItem | null>(null);
  const [customVariantId, setCustomVariantId] = useState('');
  const [customAddonIds, setCustomAddonIds] = useState<string[]>([]);
  const [customQty, setCustomQty] = useState(1);
  const [customNotes, setCustomNotes] = useState('');

  // Cart & Checkout modal + Mobile Bottom Sheet
  const [cart, setCart] = useState<CartEntry[]>([]);
  const [mobileCartOpen, setMobileCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [guestLabel, setGuestLabel] = useState('');
  const [orderNotes, setOrderNotes] = useState('');
  const [tableCodeInput, setTableCodeInput] = useState('');
  const [submittingOrder, setSubmittingOrder] = useState(false);

  // Device-scoped submitted orders & live tracking
  const [orderRefs, setOrderRefs] = useState<OrderTrackingRef[]>(() => {
    if (!tableToken) return [];
    try {
      const raw = localStorage.getItem(getStorageKey(tableToken));
      return raw ? (JSON.parse(raw) as OrderTrackingRef[]) : [];
    } catch {
      return [];
    }
  });
  const [trackedOrders, setTrackedOrders] = useState<TrackedOrder[]>([]);
  const [closedNotice, setClosedNotice] = useState(false);

  const showToast = useCallback((tone: ToastState['tone'], message: string) => {
    setToast({ tone, message });
    window.setTimeout(() => {
      setToast((curr) => (curr?.message === message ? null : curr));
    }, 3600);
  }, []);

  // SEO & Title
  useEffect(() => {
    const prevTitle = document.title;
    if (effectiveBrowseMode) {
      document.title = 'Explore Our Menu | SEA.FIRE.SALT.';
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
      ? `Table ${tableData.table.tableNumber} · Order Menu | SEA.FIRE.SALT.`
      : 'Table Ordering | SEA.FIRE.SALT.';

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
        let menuPayload = null;
        try {
          const res = await qrApiRequest('/api/v1/qr/menu');
          menuPayload = res?.menu || buildLocalMenuFallback();
        } catch {
          menuPayload = buildLocalMenuFallback();
        }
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
          menu: menuPayload,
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
          : effectiveBrowseMode
            ? 'Unable to load the menu right now.'
            : 'Unable to validate this table QR code.'
      );
    } finally {
      setLoading(false);
    }
  }, [effectiveBrowseMode, tableToken]);

  useEffect(() => {
    setLoading(true);
    void fetchTableState();
    if (effectiveBrowseMode) return undefined;
    const timer = window.setInterval(() => {
      void fetchTableState();
    }, 10000);
    return () => window.clearInterval(timer);
  }, [effectiveBrowseMode, fetchTableState]);

  const persistRefs = useCallback(
    (refs: OrderTrackingRef[]) => {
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
    async (refs: OrderTrackingRef[]) => {
      if (!tableToken || refs.length === 0) {
        setTrackedOrders([]);
        return;
      }
      const nextValid: OrderTrackingRef[] = [];
      const loaded: TrackedOrder[] = [];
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
    if (orderRefs.length === 0) return undefined;
    const timer = window.setInterval(() => {
      void refreshTrackedOrders(orderRefs);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [orderRefs, refreshTrackedOrders]);

  // Close mobile sheet / modals on Escape
  useEffect(() => {
    if (!customItem && !checkoutOpen && !mobileCartOpen) return undefined;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (customItem) setCustomItem(null);
        else if (checkoutOpen) setCheckoutOpen(false);
        else if (mobileCartOpen) setMobileCartOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [customItem, checkoutOpen, mobileCartOpen]);

  const handleContactSubmit = async (e: FormEvent<HTMLFormElement>) => {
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
      showToast('success', 'Table check-in verified. You can now order.');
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

  const hasActiveFilter = search.trim().length > 0 || dietFilter !== 'ALL';

  useEffect(() => {
    setManualFilterCollapsed({});
  }, [search, dietFilter]);

  // Dynamic Main Menu category sections built directly from the loaded menu database
  const { dynamicSections, sidebarCategories } = useMemo(() => {
    const categories = tableData?.menu?.categories || [];
    const q = search.trim().toLowerCase();

    const filterItems = (items: MenuCatalogItem[]) =>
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

    const catBySlug = new Map<string, MenuCatalogCategory>(
      categories.map((c) => [c.slug || c.id, c])
    );
    const assignedSlugs = new Set<string>();

    const groupedAll: RenderedMenuSection[] = MAIN_MENU_GROUPS.map((grp): RenderedMenuSection => {
      if (grp.isDrink) {
        for (const slug of grp.slugs) {
          if (catBySlug.has(slug)) assignedSlugs.add(slug);
        }
        const subCategories = buildDrinksSubCategories(catBySlug, filterItems);
        const totalCount = subCategories.reduce((sum, sc) => sum + sc.items.length, 0);
        return {
          key: grp.key,
          label: grp.label,
          icon: grp.icon,
          isDrink: true,
          subCategories,
          totalCount,
        };
      }

      const subCategories: SubCategorySection[] = [];
      for (const slug of grp.slugs) {
        const cat = catBySlug.get(slug);
        if (!cat) continue;
        assignedSlugs.add(slug);
        const filtered = filterItems(cat.items || []);
        if (filtered.length > 0) {
          subCategories.push({
            key: cat.slug || cat.id,
            label: cat.name,
            items: filtered,
          });
        }
      }
      const totalCount = subCategories.reduce((sum, sc) => sum + sc.items.length, 0);
      return {
        key: grp.key,
        label: grp.label,
        icon: grp.icon,
        isDrink: false,
        subCategories,
        totalCount,
      };
    }).filter((grp) => grp.totalCount > 0);

    for (const cat of categories) {
      const slug = cat.slug || cat.id;
      if (assignedSlugs.has(slug)) continue;
      const filtered = filterItems(cat.items || []);
      if (filtered.length === 0) continue;
      groupedAll.push({
        key: slug,
        label: cat.name,
        icon: Utensils,
        isDrink: BAR_CATEGORY_SLUGS.has(slug),
        subCategories: [{ key: slug, label: cat.name, items: filtered }],
        totalCount: filtered.length,
      });
    }

    const navList = [
      { key: 'ALL', label: 'All Items', icon: LayoutGrid },
      ...groupedAll.map(({ key, label, icon }) => ({ key, label, icon })),
    ];

    return { dynamicSections: groupedAll, sidebarCategories: navList };
  }, [tableData, dietFilter, search]);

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
      menuTopRef.current?.scrollIntoView({ behavior, block: 'start' });
      return;
    }

    if (hasActiveFilter) {
      setManualFilterCollapsed((prev) => (prev[key] ? { ...prev, [key]: false } : prev));
    } else {
      setOpenCategories((prev) => (prev[key] ? prev : { ...prev, [key]: true }));
    }

    window.requestAnimationFrame(() => {
      const target = sectionRefs.current[key];
      if (target) {
        target.scrollIntoView({ behavior, block: 'start' });
      }
    });
  };

  // Map quick cart quantity per dish ID
  const quickQtyByItemId = useMemo(() => {
    const map = new Map<string, number>();
    for (const entry of cart) {
      map.set(entry.item.id, (map.get(entry.item.id) || 0) + entry.quantity);
    }
    return map;
  }, [cart]);

  const handleQuickAdd = (item: MenuCatalogItem) => {
    if (!item.isAvailable) return;
    const key = `${item.id}:base::`;
    setCart((prev) => {
      const idx = prev.findIndex((c) => c.key === key);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: next[idx].quantity + 1 };
        return next;
      }
      return [
        ...prev,
        { key, item, variant: null, addons: [], quantity: 1, notes: '' },
      ];
    });
    showToast('success', `Added ${item.name} to cart.`);
  };

  const handleUpdateQuickQty = (item: MenuCatalogItem, delta: number) => {
    const baseKey = `${item.id}:base::`;
    setCart((prev) => {
      const targetIdx = prev.findIndex((c) => c.key === baseKey);
      if (targetIdx >= 0) {
        const nextQty = prev[targetIdx].quantity + delta;
        if (nextQty <= 0) return prev.filter((_, i) => i !== targetIdx);
        const next = [...prev];
        next[targetIdx] = { ...next[targetIdx], quantity: nextQty };
        return next;
      }
      return prev;
    });
  };

  const openCustomizeModal = (item: MenuCatalogItem) => {
    if (!item.isAvailable) return;
    const defVar = item.variants.find((v) => v.isDefault) || item.variants[0] || null;
    setCustomItem(item);
    setCustomVariantId(defVar?.id || '');
    setCustomAddonIds([]);
    setCustomQty(1);
    setCustomNotes('');
  };

  const handleAddFromModal = () => {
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

  const handleUpdateCartItemQty = (key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((c) => (c.key === key ? { ...c, quantity: c.quantity + delta } : c))
        .filter((c) => c.quantity > 0)
    );
  };

  const handleRemoveCartItem = (key: string) => {
    setCart((prev) => prev.filter((c) => c.key !== key));
  };

  const cartSummary = useMemo<CartSummary>(() => {
    let totalCount = 0;
    let subtotal = 0;
    let estTax = 0;
    for (const c of cart) {
      const base = c.variant ? c.variant.price : c.item.basePrice;
      const addonsSum = c.addons.reduce((s, a) => s + a.price, 0);
      const lineSub = (base + addonsSum) * c.quantity;
      totalCount += c.quantity;
      subtotal += lineSub;
      estTax += lineSub * ((c.item.taxRatePercent ?? 5) / 100);
    }
    return {
      totalCount,
      subtotal,
      estTax,
      total: subtotal + estTax,
    };
  }, [cart]);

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
      setCheckoutOpen(false);
      setMobileCartOpen(false);

      const nextRefs = [
        { orderNumber: res.order.orderNumber, trackingToken: res.trackingToken },
        ...orderRefs.filter((r) => r.orderNumber !== res.order.orderNumber),
      ];
      persistRefs(nextRefs);
      setTrackedOrders((prev) => [
        res.order,
        ...prev.filter((o) => o.orderNumber !== res.order.orderNumber),
      ]);
      setActiveView('ORDERS');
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

  if (loading) {
    return (
      <div className={`ord-page ${effectiveBrowseMode ? 'ord-page--with-navbar' : ''}`}>
        <div className="ord-shell">
          <div className="ord-skeleton-banner" />
          <div className="ord-layout">
            <section className="ord-center">
              <div className="ord-skeleton-search" />
              <div className="ord-grid">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="ord-skeleton-card" />
                ))}
              </div>
            </section>
          </div>
        </div>
      </div>
    );
  }

  if (loadError || !tableData) {
    return (
      <div className={`ord-page ${effectiveBrowseMode ? 'ord-page--with-navbar' : ''}`}>
        <div className="ord-shell">
          <div className="ord-error-card">
            <h1 className="ord-error-card__title">
              {effectiveBrowseMode ? 'Menu Unavailable' : 'Invalid Table QR Code'}
            </h1>
            <p className="ord-error-card__sub">
              {loadError || 'This table QR link is inactive or no longer valid.'}
            </p>
            <button
              type="button"
              className="ord-btn ord-btn--outline"
              onClick={() => {
                setLoading(true);
                void fetchTableState();
              }}
            >
              <RefreshCw size={15} />
              <span>Retry Verification</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const requiresContact = Boolean(
    tableData.sessionState?.requiresContactInfo && !verifiedContact
  );

  const tableBadge = tableData.table?.tableNumber
    ? `Table ${tableData.table.tableNumber}`
    : null;

  return (
    <div className={`ord-page ${effectiveBrowseMode ? 'ord-page--with-navbar' : ''}`}>
      {toast && (
        <div
          className={`ord-toast ${toast.tone === 'error' ? 'is-error' : 'is-success'}`}
          role="status"
        >
          <span>{toast.message}</span>
          <button
            type="button"
            className="ord-toast__close"
            onClick={() => setToast(null)}
            aria-label="Close notification"
          >
            <X size={15} />
          </button>
        </div>
      )}

      {/* Compact Editorial Header */}
      {effectiveBrowseMode ? (
        <header className="ord-hero">
          <div className="ord-shell ord-hero__inner">
            <div className="ord-hero__copy">
              <span className="ord-hero__eyebrow">Live Kitchen &amp; Bar</span>
              <h1 className="ord-hero__title">Explore Our Menu</h1>
              <p className="ord-hero__sub">
                Discover your favourites, freshly prepared for you.
              </p>
            </div>
            <div className="ord-hero__media" aria-hidden="true">
              <img
                src={headerFoodImg}
                alt="Freshly grilled starters at SEA.FIRE.SALT."
                width={600}
                height={400}
                decoding="async"
              />
              <div className="ord-hero__media-fade" />
            </div>
          </div>
        </header>
      ) : (
        <header className="ord-qr-bar">
          <div className="ord-shell ord-qr-bar__inner">
            <div className="ord-qr-bar__left">
              <span className="ord-qr-bar__brand">SEA.FIRE.SALT.</span>
              <span className="ord-qr-bar__table">
                Table {tableData.table?.tableNumber} · {tableData.table?.label} (
                {tableData.table?.floorName})
              </span>
            </div>

            {tableData.canOrder && !requiresContact && (
              <div className="ord-qr-bar__tabs">
                <button
                  type="button"
                  onClick={() => setActiveView('MENU')}
                  className={`ord-qr-tab ${activeView === 'MENU' ? 'is-active' : ''}`}
                >
                  Menu
                </button>
                <button
                  type="button"
                  onClick={() => setActiveView('ORDERS')}
                  className={`ord-qr-tab ${activeView === 'ORDERS' ? 'is-active' : ''}`}
                >
                  My Orders ({trackedOrders.length})
                </button>
              </div>
            )}
          </div>
        </header>
      )}

      <div className="ord-shell ord-main">
        {closedNotice && (
          <div className="ord-banner-success">
            <span>
              <CheckCircle2 size={16} />
              Your previous dining session has been completed and closed. Thank you!
            </span>
            <button type="button" onClick={() => setClosedNotice(false)} aria-label="Dismiss">
              <X size={15} />
            </button>
          </div>
        )}

        {!tableData.canOrder ? (
          <div className="ord-paused-wrap">
            <div className="ord-alert-warning">
              <p className="ord-alert-warning__title">
                Ordering Currently Paused for Table {tableData.table?.tableNumber}
              </p>
              <p className="ord-alert-warning__text">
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
          <section className="ord-checkin-card">
            <div className="ord-checkin-card__head">
              <span className="ord-checkin-card__icon">
                <UserCheck size={20} />
              </span>
              <div>
                <h1 className="ord-checkin-card__title">
                  Welcome to Table {tableData.table?.tableNumber}
                </h1>
                <p className="ord-checkin-card__sub">
                  Enter your contact details once to open ordering for your entire table.
                </p>
              </div>
            </div>

            {contactError && <div className="ord-alert-error">{contactError}</div>}

            <form className="ord-checkin-form" onSubmit={handleContactSubmit}>
              <div className="ord-field">
                <label htmlFor="sfs-guest-name">
                  Full Name <span>*</span>
                </label>
                <input
                  id="sfs-guest-name"
                  className="ord-input"
                  required
                  minLength={2}
                  value={contactForm.name}
                  onChange={(e) => setContactForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="e.g. Aarav Sharma"
                />
              </div>

              <div className="ord-field">
                <label htmlFor="sfs-guest-email">
                  Email Address <span>*</span>
                </label>
                <input
                  id="sfs-guest-email"
                  type="email"
                  className="ord-input"
                  required
                  value={contactForm.email}
                  onChange={(e) => setContactForm((f) => ({ ...f, email: e.target.value }))}
                  placeholder="e.g. aarav@example.com"
                />
              </div>

              <div className="ord-field">
                <label htmlFor="sfs-guest-phone">
                  Phone Number <span>*</span>
                </label>
                <input
                  id="sfs-guest-phone"
                  type="tel"
                  className="ord-input"
                  required
                  value={contactForm.phone}
                  onChange={(e) => setContactForm((f) => ({ ...f, phone: e.target.value }))}
                  placeholder="e.g. +91 98200 12345"
                />
              </div>

              <button
                type="submit"
                disabled={contactSubmitting}
                className="ord-btn ord-btn--primary ord-btn--full"
              >
                {contactSubmitting ? 'Verifying...' : 'Continue to Menu'}
              </button>
            </form>
          </section>
        ) : !effectiveBrowseMode && activeView === 'ORDERS' ? (
          <CustomerOrderTracker
            orders={trackedOrders}
            onRefresh={() => void refreshTrackedOrders(orderRefs)}
            onOrderMore={() => setActiveView('MENU')}
          />
        ) : (
          /* MOBILE-FIRST ORDERING WORKSPACE */
          <div className="ord-layout" ref={menuTopRef}>
            {/* Mobile Sticky Horizontal Category Strip */}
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

            {/* Center Column: Search + Filters + 3-Column Dish Grid */}
            <main className="ord-center">
              <div className="ord-toolbar">
                <div className="ord-search-wrap">
                  <Search size={16} strokeWidth={1.75} className="ord-search-icon" aria-hidden="true" />
                  <input
                    type="search"
                    className="ord-search-input"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search your favourites..."
                    aria-label="Search menu dishes"
                  />
                  {search && (
                    <button
                      type="button"
                      className="ord-search-clear"
                      onClick={() => setSearch('')}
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
                      onClick={() => setDietFilter(chip.k)}
                      className={`ord-filter-chip ${dietFilter === chip.k ? 'is-active' : ''}`}
                    >
                      {chip.diet && <DietIndicator diet={chip.diet} decorative />}
                      <span>{chip.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {tableBadge && (
                <div className="ord-table-status-strip">
                  <span>Dining at {tableBadge}</span>
                  {trackedOrders.length > 0 && (
                    <button
                      type="button"
                      className="ord-link-inline"
                      onClick={() => setActiveView('ORDERS')}
                    >
                      Track {trackedOrders.length} Active Order
                      {trackedOrders.length > 1 ? 's' : ''} →
                    </button>
                  )}
                </div>
              )}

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
                        imgSrc={resolveMenuPhoto(item.imageUrl, item.name)}
                        cartQuantity={quickQtyByItemId.get(item.id) || 0}
                        onAddQuick={handleQuickAdd}
                        onUpdateQuickQty={handleUpdateQuickQty}
                        onOpenDetail={openCustomizeModal}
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
                            <div className="ord-grid">
                              {photoItems.map(renderDishCard)}
                            </div>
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
                      : Boolean(openCategories[sec.key]);
                    const panelId = `ord-panel-${sec.key}`;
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
                        id={`ord-sec-${sec.key}`}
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
                            <h2 className="ord-section__title">{sec.label}</h2>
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
                                  const subPanelId = `ord-subpanel-${sub.key}`;
                                  const subUnit = sub.items.length === 1 ? 'drink' : 'drinks';

                                  return (
                                    <div
                                      key={sub.key}
                                      id={`ord-sub-${sub.key}`}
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
                                        <h3 className="ord-subcat__title">{sub.label}</h3>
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
                                        <h3 className="ord-subcat__title">{sub.label}</h3>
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
            </main>
          </div>
        )}
      </div>

      {/* Floating Cart Button */}
      {tableData.canOrder &&
        !requiresContact &&
        (effectiveBrowseMode || activeView === 'MENU') && (
          <button
            type="button"
            onClick={() => setMobileCartOpen(true)}
            aria-label={
              cartSummary.totalCount > 0
                ? `Open cart with ${cartSummary.totalCount} items totaling ${formatInr(cartSummary.total)}`
                : 'Open cart'
            }
            className={`ord-cart-fab ${cartSummary.totalCount > 0 ? 'has-items' : 'is-empty'}`}
          >
            <span className="ord-cart-fab__icon">
              <ShoppingBag size={18} strokeWidth={1.85} aria-hidden="true" />
            </span>
            {cartSummary.totalCount > 0 ? (
              <>
                <span className="ord-cart-fab__summary">
                  <strong>
                    {cartSummary.totalCount}{' '}
                    {cartSummary.totalCount === 1 ? 'item' : 'items'}
                  </strong>{' '}
                  · {formatInr(cartSummary.total)}
                </span>
                <span className="ord-cart-fab__cta">
                  <span>View Cart</span>
                  <ArrowRight size={14} strokeWidth={2} aria-hidden="true" />
                </span>
              </>
            ) : (
              <>
                <span className="ord-cart-fab__label">Cart</span>
                <span className="ord-cart-fab__badge">0</span>
              </>
            )}
          </button>
        )}

      {/* Cart Drawer */}
      {mobileCartOpen && (
        <div
          className="ord-sheet-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Your Cart"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileCartOpen(false);
          }}
        >
          <div className="ord-sheet">
            <OrderCartPanel
              cart={cart}
              cartSummary={cartSummary}
              tableData={tableData}
              effectiveBrowseMode={effectiveBrowseMode}
              verifiedContact={verifiedContact}
              onClearCart={() => setCart([])}
              onUpdateCartItemQty={handleUpdateCartItemQty}
              onRemoveCartItem={handleRemoveCartItem}
              onProceedToCheckout={() => {
                setMobileCartOpen(false);
                setCheckoutOpen(true);
              }}
              onCloseMobileSheet={() => setMobileCartOpen(false)}
              isMobileSheet
            />
          </div>
        </div>
      )}

      {/* Dish Detail & Customization Modal */}
      <DishDetailModal
        item={customItem}
        imgSrc={
          customItem ? resolveMenuPhoto(customItem.imageUrl, customItem.name) : null
        }
        variantId={customVariantId}
        addonIds={customAddonIds}
        qty={customQty}
        notes={customNotes}
        onSelectVariant={setCustomVariantId}
        onToggleAddon={(id) =>
          setCustomAddonIds((prev) =>
            prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
          )
        }
        onChangeQty={setCustomQty}
        onChangeNotes={setCustomNotes}
        onAddToCart={handleAddFromModal}
        onClose={() => setCustomItem(null)}
      />

      {/* Checkout Flow Modal */}
      <CheckoutModal
        isOpen={checkoutOpen}
        effectiveBrowseMode={effectiveBrowseMode}
        tableData={tableData}
        verifiedContact={verifiedContact}
        cartSummary={cartSummary}
        guestLabel={guestLabel}
        orderNotes={orderNotes}
        tableCodeInput={tableCodeInput}
        submittingOrder={submittingOrder}
        onChangeGuestLabel={setGuestLabel}
        onChangeOrderNotes={setOrderNotes}
        onChangeTableCode={setTableCodeInput}
        onNavigateToTable={() => {
          setCheckoutOpen(false);
          navigate(`/order/${encodeURIComponent(tableCodeInput.trim())}`);
        }}
        onSubmitOrder={handlePlaceOrder}
        onClose={() => setCheckoutOpen(false)}
      />
    </div>
  );
}

interface CustomerOrderTrackerProps {
  orders: TrackedOrder[];
  onRefresh: () => void;
  onOrderMore?: () => void;
}

function CustomerOrderTracker({ orders, onRefresh, onOrderMore }: CustomerOrderTrackerProps) {
  return (
    <section className="ord-tracker">
      <div className="ord-tracker__head">
        <div>
          <h2 className="ord-tracker__title">
            <ChefHat size={20} strokeWidth={1.7} aria-hidden="true" />
            <span>Your Order Status</span>
          </h2>
          <p className="ord-tracker__sub">
            Live kitchen progress for orders submitted from this device.
          </p>
        </div>

        <div className="ord-tracker__actions">
          <button type="button" className="ord-btn ord-btn--outline" onClick={onRefresh}>
            <RefreshCw size={14} />
            <span>Refresh</span>
          </button>
          {onOrderMore && (
            <button type="button" className="ord-btn ord-btn--primary" onClick={onOrderMore}>
              Order More Dishes
            </button>
          )}
        </div>
      </div>

      {orders.length === 0 ? (
        <div className="ord-empty-results">
          <p>No active orders submitted from this device yet.</p>
        </div>
      ) : (
        <div className="ord-tracker__grid">
          {orders.map((ord) => {
            const meta = STATUS_META[ord.status] || { label: ord.status, step: 1 };
            return (
              <article key={ord.orderNumber} className="ord-tracker__card">
                <div className="ord-tracker__card-top">
                  <div>
                    <p className="ord-tracker__num">{ord.orderNumber}</p>
                    <p className="ord-tracker__meta">
                      <Clock size={12} aria-hidden="true" />
                      <span>
                        Table {ord.tableNumber}
                        {ord.guestLabel ? ` · ${ord.guestLabel}` : ''}
                      </span>
                    </p>
                  </div>
                  <span className="ord-tracker__badge">{meta.label}</span>
                </div>

                {ord.status !== 'CANCELLED' && (
                  <div className="ord-steps">
                    {['Sent', 'Accepted', 'Preparing', 'Ready', 'Served'].map((label, idx) => (
                      <div
                        key={label}
                        className={`ord-step ${meta.step >= idx + 1 ? 'is-done' : ''}`}
                      >
                        <div className="ord-step__bar" />
                        <span>{label}</span>
                      </div>
                    ))}
                  </div>
                )}

                <ul className="ord-tracker__items">
                  {ord.items.map((it, idx) => (
                    <li key={idx} className="ord-tracker__item">
                      <div>
                        <span className="ord-tracker__item-name">
                          {it.quantity}× {it.name}
                          {it.variant ? ` (${it.variant})` : ''}
                        </span>
                        {it.modifiers && it.modifiers.length > 0 && (
                          <p className="ord-tracker__item-mod">
                            + {it.modifiers.map((m) => m.name).join(', ')}
                          </p>
                        )}
                        {it.notes && (
                          <p className="ord-tracker__item-note">&ldquo;{it.notes}&rdquo;</p>
                        )}
                      </div>
                      <span className="ord-tracker__item-price">{formatInr(it.lineTotal)}</span>
                    </li>
                  ))}
                </ul>

                <div className="ord-tracker__totals">
                  <div className="ord-cart__row">
                    <span>Subtotal + Taxes</span>
                    <span>
                      {formatInr(ord.subtotal)} + {formatInr(ord.taxAmount)}
                    </span>
                  </div>
                  <div className="ord-cart__grand">
                    <span>Order Total</span>
                    <span>{formatInr(ord.totalAmount)}</span>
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
