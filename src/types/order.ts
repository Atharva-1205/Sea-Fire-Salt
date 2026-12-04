export type DietType = 'VEG' | 'NON_VEG' | 'VEGAN' | 'EGGETARIAN' | 'BOTH' | 'OTHER' | string;
export type MenuAvailabilityStatus = 'AVAILABLE' | 'UNAVAILABLE' | 'ARCHIVED' | string;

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
  categoryId?: string;
  name: string;
  description?: string | null;
  price?: number;
  basePrice: number;
  availabilityStatus?: MenuAvailabilityStatus;
  isAvailable?: boolean;
  isChefSpecial?: boolean;
  isBestseller?: boolean;
  isSpicy?: boolean;
  isApc?: boolean;
  displayOnPublicMenu?: boolean;
  displayOnQrMenu?: boolean;
  displayOrder?: number;
  prepTimeMins?: number | null;
  taxRatePercent?: number | null;
  foodType?: DietType;
  dietType?: DietType;
  imageUrl?: string | null;
  variants: MenuItemVariant[];
  addons: MenuItemAddon[];
}

export interface MenuCatalogCategory {
  id: string;
  slug?: string;
  name: string;
  description?: string | null;
  imageUrl?: string | null;
  image?: string | null;
  displayOrder?: number;
  sortOrder?: number;
  items: MenuCatalogItem[];
}

export interface PublicMenuApiResponse {
  channel: 'public' | 'qr';
  menuVersion: string;
  categories: MenuCatalogCategory[];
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
  cartItemId?: string;
  version?: number;
  addedByParticipantId?: string;
  addedByName?: string;
  updatedByName?: string | null;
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
  capacity?: number | null;
}

export interface TableMenuPayload {
  canOrder: boolean;
  isBrowseOnly?: boolean;
  reason?: string;
  table: QrTableInfo | null;
  sessionState: TableSessionState | null;
  menu: {
    categories: MenuCatalogCategory[];
  } | null;
}

export interface OrderTrackingRef {
  orderNumber: string;
  trackingToken: string;
}

export interface TrackedOrderItem {
  id?: string;
  name: string;
  variant?: string | null;
  addedByName?: string | null;
  quantity: number;
  orderedQuantity?: number;
  cancelledQuantity?: number;
  status?: string;
  notes?: string | null;
  lineTotal: number;
  modifiers?: Array<{
    name: string;
    price: number;
  }>;
}

export interface TrackedOrder {
  orderNumber: string;
  tableNumber: string;
  guestLabel?: string | null;
  source?: string;
  status: string;
  notes?: string | null;
  subtotal: number;
  taxAmount: number;
  discountAmount?: number;
  totalAmount: number;
  createdAt?: string;
  updatedAt?: string;
  kotSummary?: Array<{
    kotNumber: string;
    status: string;
    stationName: string;
  }>;
  items: TrackedOrderItem[];
}

export interface QrParticipant {
  id: string;
  displayName: string;
  isCreator: boolean;
  joinedAt: string;
}

export interface ServerSharedCartItem {
  id: string;
  menuItemId: string;
  variantId: string | null;
  addonIds: string[];
  addonNames: string[];
  itemName: string;
  variantName: string | null;
  unitPrice: number;
  taxRatePercent: number;
  isTaxInclusive: boolean;
  isAvailable: boolean;
  quantity: number;
  subtotal: number;
  estTax: number;
  lineTotal: number;
  notes: string | null;
  version: number;
  addedByParticipantId: string;
  addedByName: string;
  updatedByParticipantId: string | null;
  updatedByName: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ServerSharedCart {
  items: ServerSharedCartItem[];
  totalCount: number;
  subtotal: number;
  estTax: number;
  total: number;
}

export interface QrSessionSnapshot {
  session: {
    id: string;
    sessionCode: string;
    tableNumber: string;
    tableLabel: string;
    floorName: string;
    capacity: number;
    status: string;
    guestCount: number;
    creatorName: string;
    cartVersion: number;
    openedAt: string;
    canOrder: boolean;
    reason: string | null;
  };
  currentParticipant: {
    id: string;
    displayName: string;
    isCreator: boolean;
  } | null;
  participantCount: number;
  participants: QrParticipant[];
  cartVersion: number;
  cart: ServerSharedCart;
  orders: TrackedOrder[];
}

export interface QrTableLookupResponse {
  table: {
    tableNumber: string;
    label: string;
    capacity: number;
    floorName: string;
    status: string;
  };
  hasActiveSession: boolean;
  sessionStatus: string | null;
  sessionCode: string | null;
  guestCount: number | null;
  canJoin: boolean;
  canCreate: boolean;
}

export interface QrSessionEntryResponse {
  participantToken: string;
  state: QrSessionSnapshot;
  menu: {
    categories: MenuCatalogCategory[];
  };
}
