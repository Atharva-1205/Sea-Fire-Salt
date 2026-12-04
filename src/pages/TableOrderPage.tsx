import { type FormEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  ChefHat,
  ChevronDown,
  Clock,
  LogOut,
  RefreshCw,
  Search,
  ShoppingBag,
  UserCheck,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import {
  addSharedCartItemRequest,
  clearSharedCartRequest,
  fetchQrSessionStateRequest,
  formatInr,
  getPublicWsUrl,
  getQrWsUrl,
  QrApiError,
  qrApiRequest,
  submitSharedCartOrderRequest,
  updateSharedCartItemRequest,
} from '../lib/orderApi';
import { buildMenuSections, resolveMenuPhoto } from '../lib/menuCatalogUtils';
import { useSyncedPublicMenu } from '../lib/useSyncedPublicMenu';
import type {
  CartEntry,
  CartSummary,
  CustomerContact,
  MenuCatalogCategory,
  MenuCatalogItem,
  OrderTrackingRef,
  QrSessionEntryResponse,
  QrSessionSnapshot,
  TableMenuPayload,
  TrackedOrder,
} from '../types/order';
import { DietIndicator, MenuDishCard } from '../components/order/MenuDishCard';
import { OrderCartPanel } from '../components/order/OrderCartPanel';
import { DishDetailModal } from '../components/order/DishDetailModal';
import { CheckoutModal } from '../components/order/CheckoutModal';
import { SessionLobbyScreen } from '../components/order/SessionLobbyScreen';
import headerFoodImg from '../assets/photos/paneer-tikka.jpg';
import './TableOrderPage.css';

interface ToastState {
  tone: 'success' | 'error';
  message: string;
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

const LOBBY_TOKEN_STORAGE_KEY = 'sfs_qr_lobby_session_v1';

interface StoredLobbyCredentials {
  participantToken: string;
  sessionCode?: string;
  tableNumber?: string;
}

function readStoredLobbyCredentials(): StoredLobbyCredentials | null {
  try {
    const raw = localStorage.getItem(LOBBY_TOKEN_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredLobbyCredentials;
    return parsed && typeof parsed.participantToken === 'string' && parsed.participantToken.trim()
      ? parsed
      : null;
  } catch {
    return null;
  }
}

function writeStoredLobbyCredentials(creds: StoredLobbyCredentials | null) {
  try {
    if (!creds) {
      localStorage.removeItem(LOBBY_TOKEN_STORAGE_KEY);
    } else {
      localStorage.setItem(LOBBY_TOKEN_STORAGE_KEY, JSON.stringify(creds));
    }
  } catch {
    // Ignore storage failures
  }
}

function buildTablePayloadFromLobby(
  snap: QrSessionSnapshot,
  menu: { categories: MenuCatalogCategory[] } | null
): TableMenuPayload {
  return {
    canOrder: snap.session.canOrder,
    isBrowseOnly: false,
    reason: snap.session.reason || undefined,
    table: {
      tableNumber: snap.session.tableNumber,
      label: snap.session.tableLabel,
      floorName: snap.session.floorName,
      capacity: snap.session.capacity,
    },
    sessionState: {
      hasActiveSession: true,
      sessionStatus: snap.session.status,
      canOrder: snap.session.canOrder,
      requiresContactInfo: false,
      guestCount: snap.session.guestCount,
    },
    menu,
  };
}

function buildBrowsePayloadFromMenu(
  menu: { categories: MenuCatalogCategory[] }
): TableMenuPayload {
  return {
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
    menu,
  };
}

export function TableOrderPage({ isPublicBrowse = false }: { isPublicBrowse?: boolean }) {
  const { tableToken } = useParams<{ tableToken?: string }>();
  const navigate = useNavigate();
  const effectiveBrowseMode = Boolean(isPublicBrowse);
  const isLobbyMode = !effectiveBrowseMode && !tableToken;

  const syncedBrowseMenu = useSyncedPublicMenu('public', effectiveBrowseMode);
  const { refreshMenu: refreshPublicBrowseMenu } = syncedBrowseMenu;

  const [tableData, setTableData] = useState<TableMenuPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [toast, setToast] = useState<ToastState | null>(null);

  // Generic QR Lobby + Real-Time Shared Session State
  const [participantToken, setParticipantToken] = useState<string | null>(() =>
    !isPublicBrowse && !tableToken ? readStoredLobbyCredentials()?.participantToken ?? null : null
  );
  const [lobbyState, setLobbyState] = useState<QrSessionSnapshot | null>(null);
  const [lobbyMenu, setLobbyMenu] = useState<{ categories: MenuCatalogCategory[] } | null>(null);
  const [wsConnected, setWsConnected] = useState(false);
  const [busyCartItemId, setBusyCartItemId] = useState<string | null>(null);
  const lobbyWsRef = useRef<WebSocket | null>(null);
  const wsPingRef = useRef<number | null>(null);
  const wsReconnectRef = useRef<number | null>(null);
  const wsRetryCountRef = useRef(0);
  const latestCartVersionRef = useRef(0);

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

  const clearLobbySession = useCallback((showClosedMessage = false) => {
    writeStoredLobbyCredentials(null);
    if (wsReconnectRef.current) {
      window.clearTimeout(wsReconnectRef.current);
      wsReconnectRef.current = null;
    }
    if (wsPingRef.current) {
      window.clearInterval(wsPingRef.current);
      wsPingRef.current = null;
    }
    if (lobbyWsRef.current) {
      try {
        lobbyWsRef.current.close(1000, 'Left lobby session');
      } catch {
        // ignore close error
      }
      lobbyWsRef.current = null;
    }
    setWsConnected(false);
    setParticipantToken(null);
    setLobbyState(null);
    setTableData(null);
    latestCartVersionRef.current = 0;
    setActiveView('MENU');
    setCheckoutOpen(false);
    setMobileCartOpen(false);
    if (showClosedMessage) {
      setClosedNotice(true);
    }
  }, []);

  const applyLobbySnapshot = useCallback(
    (snap: QrSessionSnapshot, menuOverride?: { categories: MenuCatalogCategory[] } | null) => {
      latestCartVersionRef.current = Math.max(latestCartVersionRef.current, snap.cartVersion);
      setLobbyState(snap);
      if (menuOverride) {
        setLobbyMenu(menuOverride);
      }
      const resolvedMenu = menuOverride ?? lobbyMenu;
      setTableData((prev) => buildTablePayloadFromLobby(snap, resolvedMenu || prev?.menu || null));
    },
    [lobbyMenu]
  );

  const handleEnteredLobbySession = useCallback(
    (res: QrSessionEntryResponse) => {
      writeStoredLobbyCredentials({
        participantToken: res.participantToken,
        sessionCode: res.state.session.sessionCode,
        tableNumber: res.state.session.tableNumber,
      });
      setClosedNotice(false);
      setParticipantToken(res.participantToken);
      setLobbyMenu(res.menu);
      latestCartVersionRef.current = res.state.cartVersion;
      setLobbyState(res.state);
      setTableData(buildTablePayloadFromLobby(res.state, res.menu));
      setLoadError('');
      setLoading(false);
      showToast(
        'success',
        `Connected to Table ${res.state.session.tableNumber} (${res.state.session.sessionCode}).`
      );
    },
    [showToast]
  );

  const fetchTableState = useCallback(async () => {
    try {
      if (effectiveBrowseMode) {
        await refreshPublicBrowseMenu({ forceFresh: true });
        return;
      }

      if (isLobbyMode) {
        if (!participantToken) {
          setLoadError('');
          return;
        }
        try {
          const res = await fetchQrSessionStateRequest(participantToken, true);
          applyLobbySnapshot(res.state, res.menu ?? null);
          setLoadError('');
        } catch (err) {
          if (
            err instanceof QrApiError &&
            (err.code === 'SESSION_CLOSED' || err.code === 'PARTICIPANT_TOKEN_INVALID')
          ) {
            clearLobbySession(err.code === 'SESSION_CLOSED');
            setLoadError('');
          } else {
            throw err;
          }
        }
        return;
      }

      const res = await qrApiRequest(`/api/v1/qr/tables/${encodeURIComponent(tableToken!)}`);
      setTableData(res);
      setLoadError('');
    } catch (err) {
      setLoadError(
        err instanceof QrApiError
          ? err.message
          : effectiveBrowseMode
            ? 'Unable to load the menu right now.'
            : isLobbyMode
              ? 'Unable to reconnect to your table session.'
              : 'Unable to validate this table QR code.'
      );
    } finally {
      setLoading(false);
    }
  }, [
    applyLobbySnapshot,
    clearLobbySession,
    effectiveBrowseMode,
    isLobbyMode,
    participantToken,
    refreshPublicBrowseMenu,
    tableToken,
  ]);

  useEffect(() => {
    if (!effectiveBrowseMode) return;
    setLoading(syncedBrowseMenu.loading);
    if (syncedBrowseMenu.menu) {
      setTableData(buildBrowsePayloadFromMenu({ categories: syncedBrowseMenu.menu.categories }));
      setLoadError('');
    } else if (syncedBrowseMenu.error) {
      setTableData(null);
      setLoadError(syncedBrowseMenu.error);
    }
  }, [
    effectiveBrowseMode,
    syncedBrowseMenu.error,
    syncedBrowseMenu.loading,
    syncedBrowseMenu.menu,
  ]);

  useEffect(() => {
    if (effectiveBrowseMode) return undefined;
    setLoading(true);
    void fetchTableState();
    if (isLobbyMode) return undefined;

    const timer = window.setInterval(() => {
      void fetchTableState();
    }, 10000);

    let active = true;
    let publicWs: WebSocket | null = null;
    const publicConnectTimer = window.setTimeout(() => {
      if (!active) return;
      try {
        const sock = new WebSocket(getPublicWsUrl());
        publicWs = sock;
        sock.onopen = () => {
          if (!active && sock.readyState === WebSocket.OPEN) {
            sock.close(1000, 'Cleanup');
          }
        };
        sock.onmessage = (ev) => {
          if (!active) return;
          try {
            const msg = JSON.parse(String(ev.data)) as { event?: string };
            if (msg.event === 'menu:updated') {
              void fetchTableState();
            }
          } catch {
            // ignore
          }
        };
      } catch {
        // ignore WS failure; polling remains active
      }
    }, 35);

    return () => {
      active = false;
      window.clearTimeout(publicConnectTimer);
      window.clearInterval(timer);
      if (publicWs && publicWs.readyState === WebSocket.OPEN) {
        try {
          publicWs.close(1000, 'Cleanup');
        } catch {
          // ignore
        }
      }
    };
  }, [effectiveBrowseMode, isLobbyMode, fetchTableState]);

  // Real-time WebSocket synchronization + auto-reconnect + visibility resync for QR Lobby sessions
  useEffect(() => {
    if (!isLobbyMode || !participantToken) return undefined;
    let active = true;

    const cleanupSocketTimers = () => {
      if (wsPingRef.current) {
        window.clearInterval(wsPingRef.current);
        wsPingRef.current = null;
      }
      if (wsReconnectRef.current) {
        window.clearTimeout(wsReconnectRef.current);
        wsReconnectRef.current = null;
      }
    };

    const connectWs = () => {
      if (!active || !participantToken) return;
      cleanupSocketTimers();

      let ws: WebSocket;
      try {
        ws = new WebSocket(getQrWsUrl(participantToken));
      } catch {
        setWsConnected(false);
        return;
      }
      lobbyWsRef.current = ws;

      ws.onopen = () => {
        if (!active) {
          if (ws.readyState === WebSocket.OPEN) {
            ws.close(1000, 'Effect cleanup');
          }
          return;
        }
        wsRetryCountRef.current = 0;
        setWsConnected(true);
        wsPingRef.current = window.setInterval(() => {
          if (ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({ type: 'ping' }));
          }
        }, 15000);
      };

      ws.onmessage = (event) => {
        if (!active) return;
        try {
          const msg = JSON.parse(String(event.data)) as { event: string; payload: any };
          if (msg.event === 'session:sync' && msg.payload) {
            applyLobbySnapshot(msg.payload as QrSessionSnapshot);
          } else if (msg.event === 'cart:updated' && msg.payload) {
            const { cart, cartVersion, sessionStatus, actorName } = msg.payload;
            setLobbyState((prev) => {
              if (!prev) return prev;
              if (typeof cartVersion === 'number' && cartVersion < prev.cartVersion) {
                return prev;
              }
              latestCartVersionRef.current = cartVersion ?? prev.cartVersion;
              const nextStatus = sessionStatus || prev.session.status;
              const nextCanOrder = ['OPEN', 'ORDERING', 'REOPENED'].includes(nextStatus);
              const nextSnap: QrSessionSnapshot = {
                ...prev,
                cartVersion: cartVersion ?? prev.cartVersion,
                cart: cart ?? prev.cart,
                session: {
                  ...prev.session,
                  status: nextStatus,
                  cartVersion: cartVersion ?? prev.session.cartVersion,
                  canOrder: nextCanOrder,
                },
              };
              setTableData((td) =>
                buildTablePayloadFromLobby(nextSnap, lobbyMenu || td?.menu || null)
              );
              return nextSnap;
            });
            if (actorName && actorName !== lobbyState?.currentParticipant?.displayName) {
              showToast('success', `${actorName} updated the shared table cart.`);
            }
          } else if (msg.event === 'qr:participant_joined' && msg.payload) {
            const joinedName = msg.payload?.participant?.displayName || 'A guest';
            if (joinedName !== lobbyState?.currentParticipant?.displayName) {
              showToast('success', `${joinedName} joined your table session.`);
            }
            if (ws.readyState === WebSocket.OPEN) {
              ws.send(JSON.stringify({ type: 'sync' }));
            }
          } else if (msg.event === 'order:created' && msg.payload) {
            if (msg.payload?.submittedBy !== lobbyState?.currentParticipant?.displayName) {
              showToast(
                'success',
                `Order ${msg.payload?.orderNumber || ''} sent to kitchen by ${
                  msg.payload?.submittedBy || 'a diner'
                }.`
              );
            }
            if (ws.readyState === WebSocket.OPEN) {
              ws.send(JSON.stringify({ type: 'sync' }));
            }
          } else if (msg.event === 'menu:updated') {
            void fetchTableState();
          } else if (msg.event === 'session:closed') {
            active = false;
            clearLobbySession(true);
          }
        } catch {
          // Ignore malformed frame
        }
      };

      ws.onclose = (ev) => {
        if (!active) return;
        cleanupSocketTimers();
        setWsConnected(false);
        if (ev.code === 1008) {
          void fetchTableState();
          return;
        }
        const delay = Math.min(10000, 1000 * Math.pow(2, Math.min(wsRetryCountRef.current, 3)));
        wsRetryCountRef.current += 1;
        wsReconnectRef.current = window.setTimeout(connectWs, delay);
      };
    };

    const lobbyConnectTimer = window.setTimeout(connectWs, 35);

    const handleReconnectSignal = () => {
      if (!active || document.visibilityState === 'hidden') return;
      void fetchTableState();
      if (!lobbyWsRef.current || lobbyWsRef.current.readyState === WebSocket.CLOSED) {
        wsRetryCountRef.current = 0;
        connectWs();
      } else if (lobbyWsRef.current.readyState === WebSocket.OPEN) {
        lobbyWsRef.current.send(JSON.stringify({ type: 'sync' }));
      }
    };

    window.addEventListener('online', handleReconnectSignal);
    document.addEventListener('visibilitychange', handleReconnectSignal);

    return () => {
      active = false;
      window.clearTimeout(lobbyConnectTimer);
      window.removeEventListener('online', handleReconnectSignal);
      document.removeEventListener('visibilitychange', handleReconnectSignal);
      cleanupSocketTimers();
      if (lobbyWsRef.current) {
        if (lobbyWsRef.current.readyState === WebSocket.OPEN) {
          try {
            lobbyWsRef.current.close(1000, 'Effect cleanup');
          } catch {
            // ignore
          }
        }
        lobbyWsRef.current = null;
      }
    };
  }, [
    applyLobbySnapshot,
    clearLobbySession,
    fetchTableState,
    isLobbyMode,
    lobbyMenu,
    lobbyState?.currentParticipant?.displayName,
    participantToken,
    showToast,
  ]);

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

  // Dynamic Main Menu category sections built directly from the loaded RMS menu database
  const { dynamicSections, sidebarCategories } = useMemo(
    () => buildMenuSections(tableData?.menu?.categories || [], { search, dietFilter }),
    [tableData, dietFilter, search]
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

  const catalogItemById = useMemo(() => {
    const map = new Map<string, MenuCatalogItem>();
    for (const cat of tableData?.menu?.categories || []) {
      for (const item of cat.items || []) {
        map.set(item.id, item);
      }
    }
    return map;
  }, [tableData]);

  const effectiveCart = useMemo<CartEntry[]>(() => {
    if (!isLobbyMode) return cart;
    if (!lobbyState) return [];
    return lobbyState.cart.items.map((sc) => {
      const matchedItem = catalogItemById.get(sc.menuItemId);
      const fallbackItem: MenuCatalogItem = matchedItem || {
        id: sc.menuItemId,
        name: sc.itemName,
        basePrice: sc.unitPrice,
        isAvailable: sc.isAvailable,
        taxRatePercent: sc.taxRatePercent,
        variants: [],
        addons: [],
      };
      const matchedVariant = sc.variantId
        ? fallbackItem.variants.find((v) => v.id === sc.variantId) || {
            id: sc.variantId,
            name: sc.variantName || 'Selected',
            price: sc.unitPrice,
          }
        : null;
      const matchedAddons = sc.addonIds.map((addonId, idx) => {
        const found = fallbackItem.addons.find((a) => a.id === addonId);
        return found || { id: addonId, name: sc.addonNames[idx] || 'Addon', price: 0 };
      });
      return {
        key: sc.id,
        cartItemId: sc.id,
        version: sc.version,
        addedByParticipantId: sc.addedByParticipantId,
        addedByName: sc.addedByName,
        updatedByName: sc.updatedByName,
        item: fallbackItem,
        variant: matchedVariant,
        addons: matchedAddons,
        quantity: sc.quantity,
        notes: sc.notes || '',
      };
    });
  }, [cart, catalogItemById, isLobbyMode, lobbyState]);

  // Map quick cart quantity per dish ID
  const quickQtyByItemId = useMemo(() => {
    const map = new Map<string, number>();
    for (const entry of effectiveCart) {
      map.set(entry.item.id, (map.get(entry.item.id) || 0) + entry.quantity);
    }
    return map;
  }, [effectiveCart]);

  const handleLobbyCartError = useCallback(
    (err: unknown, fallbackMessage: string) => {
      if (err instanceof QrApiError) {
        if (err.code === 'SESSION_CLOSED' || err.code === 'PARTICIPANT_TOKEN_INVALID') {
          clearLobbySession(err.code === 'SESSION_CLOSED');
          return;
        }
        if (err.code === 'STALE_CART_STATE' && err.details) {
          applyLobbySnapshot(err.details as QrSessionSnapshot);
          showToast('error', err.message);
          return;
        }
        showToast('error', err.message);
        return;
      }
      showToast('error', fallbackMessage);
    },
    [applyLobbySnapshot, clearLobbySession, showToast]
  );

  const handleQuickAdd = async (item: MenuCatalogItem) => {
    if (!item.isAvailable) return;
    if (isLobbyMode) {
      if (!participantToken || !lobbyState?.session.canOrder) return;
      setBusyCartItemId(item.id);
      try {
        const res = await addSharedCartItemRequest(participantToken, {
          menuItemId: item.id,
          quantity: 1,
        });
        applyLobbySnapshot(res.state);
        showToast('success', `Added ${item.name} to shared table cart.`);
      } catch (err) {
        handleLobbyCartError(err, 'Unable to add item to shared cart.');
      } finally {
        setBusyCartItemId(null);
      }
      return;
    }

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

  const handleUpdateQuickQty = async (item: MenuCatalogItem, delta: number) => {
    if (isLobbyMode) {
      if (!participantToken || !lobbyState?.session.canOrder) return;
      if (delta > 0) {
        await handleQuickAdd(item);
        return;
      }
      const myId = lobbyState.currentParticipant?.id;
      const targetRow =
        lobbyState.cart.items.find(
          (r) => r.menuItemId === item.id && r.addedByParticipantId === myId
        ) || lobbyState.cart.items.find((r) => r.menuItemId === item.id);
      if (!targetRow) return;

      setBusyCartItemId(targetRow.id);
      try {
        const res = await updateSharedCartItemRequest(participantToken, targetRow.id, {
          quantity: Math.max(0, targetRow.quantity + delta),
          expectedVersion: targetRow.version,
        });
        applyLobbySnapshot(res.state);
      } catch (err) {
        handleLobbyCartError(err, 'Unable to update item quantity.');
      } finally {
        setBusyCartItemId(null);
      }
      return;
    }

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

  const handleAddFromModal = async () => {
    if (!customItem) return;
    const variant = customItem.variants.find((v) => v.id === customVariantId) || null;
    const addons = customItem.addons.filter((a) => customAddonIds.includes(a.id));

    if (isLobbyMode) {
      if (!participantToken || !lobbyState?.session.canOrder) return;
      setBusyCartItemId(customItem.id);
      try {
        const res = await addSharedCartItemRequest(participantToken, {
          menuItemId: customItem.id,
          variantId: variant?.id || null,
          addonIds: addons.map((a) => a.id),
          quantity: customQty,
          notes: customNotes.trim() || null,
        });
        applyLobbySnapshot(res.state);
        showToast('success', `Added ${customQty}× ${customItem.name} to shared table cart.`);
        setCustomItem(null);
      } catch (err) {
        handleLobbyCartError(err, 'Unable to add customized dish.');
      } finally {
        setBusyCartItemId(null);
      }
      return;
    }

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

  const handleUpdateCartItemQty = async (key: string, delta: number) => {
    if (isLobbyMode) {
      if (!participantToken || !lobbyState?.session.canOrder) return;
      const targetRow = lobbyState.cart.items.find((r) => r.id === key);
      if (!targetRow) return;
      setBusyCartItemId(targetRow.id);
      try {
        const res = await updateSharedCartItemRequest(participantToken, targetRow.id, {
          quantity: Math.max(0, targetRow.quantity + delta),
          expectedVersion: targetRow.version,
        });
        applyLobbySnapshot(res.state);
      } catch (err) {
        handleLobbyCartError(err, 'Unable to update cart quantity.');
      } finally {
        setBusyCartItemId(null);
      }
      return;
    }

    setCart((prev) =>
      prev
        .map((c) => (c.key === key ? { ...c, quantity: c.quantity + delta } : c))
        .filter((c) => c.quantity > 0)
    );
  };

  const handleRemoveCartItem = async (key: string) => {
    if (isLobbyMode) {
      if (!participantToken || !lobbyState?.session.canOrder) return;
      const targetRow = lobbyState.cart.items.find((r) => r.id === key);
      if (!targetRow) return;
      setBusyCartItemId(targetRow.id);
      try {
        const res = await updateSharedCartItemRequest(participantToken, targetRow.id, {
          quantity: 0,
          expectedVersion: targetRow.version,
        });
        applyLobbySnapshot(res.state);
      } catch (err) {
        handleLobbyCartError(err, 'Unable to remove item.');
      } finally {
        setBusyCartItemId(null);
      }
      return;
    }

    setCart((prev) => prev.filter((c) => c.key !== key));
  };

  const handleClearCart = async () => {
    if (isLobbyMode) {
      if (!participantToken || !lobbyState?.session.canOrder) return;
      setBusyCartItemId('ALL');
      try {
        const res = await clearSharedCartRequest(participantToken, lobbyState.cartVersion);
        applyLobbySnapshot(res.state);
        showToast('success', 'Shared cart cleared.');
      } catch (err) {
        handleLobbyCartError(err, 'Unable to clear shared cart.');
      } finally {
        setBusyCartItemId(null);
      }
      return;
    }
    setCart([]);
  };

  const cartSummary = useMemo<CartSummary>(() => {
    if (isLobbyMode && lobbyState) {
      return {
        totalCount: lobbyState.cart.totalCount,
        subtotal: lobbyState.cart.subtotal,
        estTax: lobbyState.cart.estTax,
        total: lobbyState.cart.total,
      };
    }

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
  }, [cart, isLobbyMode, lobbyState]);

  const effectiveTrackedOrders = isLobbyMode && lobbyState ? lobbyState.orders : trackedOrders;

  const handlePlaceOrder = async () => {
    if (isLobbyMode) {
      if (!participantToken || !lobbyState || lobbyState.cart.items.length === 0) return;
      setSubmittingOrder(true);
      try {
        const res = await submitSharedCartOrderRequest(participantToken, {
          notes: orderNotes.trim() || null,
          expectedCartVersion: lobbyState.cartVersion,
        });
        applyLobbySnapshot(res.state);
        setOrderNotes('');
        setClosedNotice(false);
        setCheckoutOpen(false);
        setMobileCartOpen(false);
        setActiveView('ORDERS');
        showToast(
          'success',
          `Order ${res.order?.orderNumber || ''} sent for staff & kitchen review!`
        );
      } catch (err) {
        handleLobbyCartError(err, 'Unable to submit shared order. Please try again.');
      } finally {
        setSubmittingOrder(false);
      }
      return;
    }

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

  if (!loading && isLobbyMode && (!participantToken || !lobbyState)) {
    return (
      <div className="ord-page">
        <SessionLobbyScreen
          closedNotice={closedNotice}
          onDismissClosedNotice={() => setClosedNotice(false)}
          onEnteredSession={handleEnteredLobbySession}
        />
      </div>
    );
  }

  if (loadError || !tableData) {
    return (
      <div className={`ord-page ${effectiveBrowseMode ? 'ord-page--with-navbar' : ''}`}>
        <div className="ord-shell">
          <div className="ord-error-card">
            <h1 className="ord-error-card__title">
              {effectiveBrowseMode
                ? 'Menu Unavailable'
                : isLobbyMode
                  ? 'Session Connection Interrupted'
                  : 'Invalid Table QR Code'}
            </h1>
            <p className="ord-error-card__sub">
              {loadError || 'This table QR link is inactive or no longer valid.'}
            </p>
            <div className="ord-modal__actions">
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
              {isLobbyMode && (
                <button
                  type="button"
                  className="ord-btn ord-btn--primary"
                  onClick={() => clearLobbySession(false)}
                >
                  Return to Table Lobby
                </button>
              )}
            </div>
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

            <div className="ord-qr-bar__right">
              {isLobbyMode && lobbyState && (
                <span className={`ord-sync-badge ${wsConnected ? 'is-live' : ''}`}>
                  {wsConnected ? <Wifi size={12} /> : <WifiOff size={12} />}
                  <span>{wsConnected ? 'Live Sync' : 'Reconnecting'}</span>
                </span>
              )}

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
                    {isLobbyMode ? 'Table Orders' : 'My Orders'} ({effectiveTrackedOrders.length})
                  </button>
                </div>
              )}

              {isLobbyMode && (
                <button
                  type="button"
                  onClick={() => clearLobbySession(false)}
                  className="ord-leave-btn"
                  title="Leave this table lobby view on your phone"
                >
                  <LogOut size={12} />
                  <span>Switch Table</span>
                </button>
              )}
            </div>
          </div>

          {isLobbyMode && lobbyState && (
            <div className="ord-lobby-bar-sub">
              <div className="ord-shell ord-lobby-bar-sub__inner">
                <span>
                  Session <strong>{lobbyState.session.sessionCode}</strong> ·{' '}
                  {lobbyState.session.guestCount} guests · Host: {lobbyState.session.creatorName}
                </span>
                <div className="ord-participant-chips">
                  {lobbyState.participants.map((p) => {
                    const isSelf = p.id === lobbyState.currentParticipant?.id;
                    return (
                      <span
                        key={p.id}
                        className={`ord-participant-chip ${isSelf ? 'is-self' : ''}`}
                      >
                        {p.displayName}
                        {isSelf ? ' (You)' : ''}
                        {p.isCreator ? ' ★' : ''}
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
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
            {effectiveTrackedOrders.length > 0 && (
              <CustomerOrderTracker
                orders={effectiveTrackedOrders}
                onRefresh={() => {
                  if (isLobbyMode) {
                    void fetchTableState();
                  } else {
                    void refreshTrackedOrders(orderRefs);
                  }
                }}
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
            orders={effectiveTrackedOrders}
            onRefresh={() => {
              if (isLobbyMode) {
                void fetchTableState();
              } else {
                void refreshTrackedOrders(orderRefs);
              }
            }}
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
                  <span>
                    Dining at {tableBadge}
                    {isLobbyMode && lobbyState
                      ? ` · ${lobbyState.participantCount} ${
                          lobbyState.participantCount === 1 ? 'diner' : 'diners'
                        } in shared cart`
                      : ''}
                  </span>
                  {effectiveTrackedOrders.length > 0 && (
                    <button
                      type="button"
                      className="ord-link-inline"
                      onClick={() => setActiveView('ORDERS')}
                    >
                      Track {effectiveTrackedOrders.length} Active Order
                      {effectiveTrackedOrders.length > 1 ? 's' : ''} →
                    </button>
                  )}
                </div>
              )}

              {dynamicSections.length === 0 ? (
                (tableData.menu?.categories || []).length === 0 ? (
                  <div className="ord-empty-results">
                    <p>Our live menu is currently being updated. Please check back shortly.</p>
                    <button
                      type="button"
                      className="ord-btn ord-btn--outline"
                      onClick={() => {
                        setLoading(true);
                        void fetchTableState();
                      }}
                    >
                      Refresh Menu
                    </button>
                  </div>
                ) : (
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
                )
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
              cart={effectiveCart}
              cartSummary={cartSummary}
              tableData={tableData}
              effectiveBrowseMode={effectiveBrowseMode}
              verifiedContact={verifiedContact}
              isSharedSession={isLobbyMode}
              currentParticipantId={lobbyState?.currentParticipant?.id ?? null}
              participantCount={lobbyState?.participantCount ?? 1}
              sessionCode={lobbyState?.session.sessionCode ?? null}
              busyItemId={busyCartItemId}
              canModifyCart={!isLobbyMode || Boolean(lobbyState?.session.canOrder)}
              onClearCart={() => void handleClearCart()}
              onUpdateCartItemQty={(k, d) => void handleUpdateCartItemQty(k, d)}
              onRemoveCartItem={(k) => void handleRemoveCartItem(k)}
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
        isSharedSession={isLobbyMode}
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
        onSubmitOrder={() => void handlePlaceOrder()}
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

                {ord.kotSummary && ord.kotSummary.length > 0 && (
                  <div className="ord-tracker__kots">
                    {ord.kotSummary.map((kot) => (
                      <span key={kot.kotNumber} className="ord-tracker__kot-pill">
                        {kot.stationName}: {kot.status}
                      </span>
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
                        {it.addedByName && (
                          <span className="ord-tracker__item-author">
                            by {it.addedByName}
                          </span>
                        )}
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
