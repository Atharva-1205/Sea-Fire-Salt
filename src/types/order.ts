export type DietType = 'VEG' | 'NON_VEG' | 'VEGAN' | 'EGGETARIAN' | 'BOTH' | string;

export interface MenuItemVariant {
  id: string;
  name: string;
  price: number;
  isDefault?: boolean;
}

export interface MenuItemAddon {
  id: string;
  name: string;
  price: number;
}

export interface MenuCatalogItem {
  id: string;
  name: string;
  description?: string | null;
  basePrice: number;
  isAvailable?: boolean;
  isChefSpecial?: boolean;
  isBestseller?: boolean;
  isSpicy?: boolean;
  isApc?: boolean;
  prepTimeMins?: number | null;
  taxRatePercent?: number | null;
  dietType?: DietType;
  imageUrl?: string | null;
  variants: MenuItemVariant[];
  addons: MenuItemAddon[];
}

export interface MenuCatalogCategory {
  id: string;
  slug?: string;
  name: string;
  items: MenuCatalogItem[];
}

export interface RawDrinkItem {
  name: string;
  description?: string;
  basePrice: number;
  isApc?: boolean;
  dietType?: DietType;
  isChefSpecial?: boolean;
  imageUrl?: string | null;
  variants: Array<{
    name: string;
    price: number;
    isDefault?: boolean;
  }>;
}

export interface RawDrinkCategory {
  slug: string;
  name: string;
  defaultImage: string;
  items: RawDrinkItem[];
}

export interface CartEntry {
  key: string;
  item: MenuCatalogItem;
  variant: MenuItemVariant | null;
  addons: MenuItemAddon[];
  quantity: number;
  notes: string;
}

export interface CartSummary {
  totalCount: number;
  subtotal: number;
  estTax: number;
  total: number;
}

export interface CustomerContact {
  name: string;
  email?: string;
  phone?: string;
}

export interface TableSessionState {
  hasActiveSession?: boolean;
  sessionStatus?: string | null;
  canOrder?: boolean;
  guestCount?: number | null;
  requiresContactInfo?: boolean;
  verifiedContact?: CustomerContact | null;
  activeSession?: {
    guestCount?: number | null;
  } | null;
}

export interface QrTableInfo {
  id?: string;
  tableNumber: string;
  label?: string | null;
  floorName?: string | null;
  capacity?: number;
}

export interface TableMenuPayload {
  isBrowseMode?: boolean;
  isBrowseOnly?: boolean;
  canOrder?: boolean;
  reason?: string | null;
  blockedReason?: string | null;
  table: QrTableInfo | null;
  sessionState?: TableSessionState | null;
  menu?: {
    categories?: MenuCatalogCategory[];
  } | null;
}

export interface TrackedOrderModifier {
  name: string;
  price?: number;
}

export interface TrackedOrderItem {
  id?: string;
  menuItemName?: string;
  name?: string;
  variant?: string | null;
  variantName?: string | null;
  modifiers?: TrackedOrderModifier[];
  quantity: number;
  lineTotal: number;
  totalPrice?: number;
  status?: string;
  notes?: string | null;
}

export interface TrackedOrder {
  id?: string;
  orderNumber: string;
  tableNumber?: string;
  status: string;
  createdAt?: string;
  guestLabel?: string | null;
  subtotal: number;
  taxAmount: number;
  totalAmount: number;
  items: TrackedOrderItem[];
}

export interface OrderTrackingRef {
  orderNumber: string;
  trackingToken: string;
}
