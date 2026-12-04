import type {
  PublicMenuApiResponse,
  QrSessionEntryResponse,
  QrSessionSnapshot,
  QrTableLookupResponse,
  TrackedOrder,
} from '../types/order';

export class QrApiError extends Error {
  status: number;
  code: string;
  details: unknown;

  constructor(message: string, status = 500, code = 'QR_API_ERROR', details: unknown = null) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

function isLocalNetworkHost(hostname: string): boolean {
  return (
    hostname === 'localhost' ||
    hostname === '127.0.0.1' ||
    hostname.endsWith('.local') ||
    /^10\./.test(hostname) ||
    /^192\.168\./.test(hostname) ||
    /^172\.(1[6-9]|2\d|3[01])\./.test(hostname)
  );
}

function getDirectFallbackBase(): string | null {
  const configured = import.meta.env?.VITE_HMS_API_URL;
  if (configured) return configured.replace(/\/$/, '');
  if (typeof window !== 'undefined' && window.location.protocol.startsWith('http')) {
    return `${window.location.protocol}//${window.location.hostname}:4000`;
  }
  return 'http://127.0.0.1:4000';
}

export function getQrWsUrl(participantToken: string): string {
  const configured = import.meta.env?.VITE_HMS_API_URL?.replace(/\/$/, '') || '';
  const qs = new URLSearchParams({ participantToken }).toString();
  if (configured) {
    const wsBase = configured.replace(/^http/i, 'ws');
    return `${wsBase}/ws/qr?${qs}`;
  }
  if (typeof window !== 'undefined' && window.location.protocol.startsWith('http')) {
    const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    return `${proto}//${window.location.host}/ws/qr?${qs}`;
  }
  return `ws://127.0.0.1:4000/ws/qr?${qs}`;
}

export function getPublicWsUrl(): string {
  const configured = import.meta.env?.VITE_HMS_API_URL?.replace(/\/$/, '') || '';
  if (configured) {
    const wsBase = configured.replace(/^http/i, 'ws');
    return `${wsBase}/ws/public`;
  }
  if (typeof window !== 'undefined' && window.location.protocol.startsWith('http')) {
    const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    return `${proto}//${window.location.host}/ws/public`;
  }
  return 'ws://127.0.0.1:4000/ws/public';
}

export function resolveBackendAssetUrl(url?: string | null): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('data:') || trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed;
  }
  if (trimmed.startsWith('/api/public/media/') || trimmed.startsWith('/uploads/')) {
    const configured = import.meta.env?.VITE_HMS_API_URL?.replace(/\/$/, '') || '';
    if (configured) {
      return `${configured}${trimmed}`;
    }
    return trimmed;
  }
  return trimmed.startsWith('/') ? trimmed : null;
}

export async function qrApiRequest<T = any>(path: string, options: RequestInit = {}): Promise<T> {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const configured = import.meta.env?.VITE_HMS_API_URL?.replace(/\/$/, '') || '';
  const primaryUrl = `${configured}${normalizedPath}`;
  const canTryLocalDirectPort =
    !configured &&
    typeof window !== 'undefined' &&
    isLocalNetworkHost(window.location.hostname);

  const headers = new Headers(options.headers || {});
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  let response;
  try {
    response = await fetch(primaryUrl, { ...options, headers });
  } catch {
    if (!canTryLocalDirectPort) {
      throw new QrApiError(
        'Unable to reach the restaurant ordering server. Please check Wi-Fi connection.',
        0,
        'NETWORK_UNREACHABLE'
      );
    }
    const fallbackUrl = `${getDirectFallbackBase()}${normalizedPath}`;
    try {
      response = await fetch(fallbackUrl, { ...options, headers });
    } catch {
      throw new QrApiError(
        'Unable to reach the restaurant ordering server. Please check Wi-Fi connection.',
        0,
        'NETWORK_UNREACHABLE'
      );
    }
  }

  const contentType = response.headers.get('content-type') || '';
  if (response.ok && !contentType.includes('application/json') && !configured) {
    if (!canTryLocalDirectPort) {
      throw new QrApiError(
        'Restaurant ordering backend unavailable on static host.',
        404,
        'BACKEND_UNAVAILABLE'
      );
    }
    const fallbackUrl = `${getDirectFallbackBase()}${normalizedPath}`;
    if (fallbackUrl !== primaryUrl) {
      try {
        response = await fetch(fallbackUrl, { ...options, headers });
      } catch {
        throw new QrApiError(
          'Unable to reach the restaurant ordering server. Please check Wi-Fi connection.',
          0,
          'NETWORK_UNREACHABLE'
        );
      }
    }
  }

  let payload = null;
  const finalType = response.headers.get('content-type') || '';
  if (finalType.includes('application/json')) {
    payload = await response.json();
  }

  if (!response.ok) {
    const errObj = payload && typeof payload === 'object' ? payload.error : null;
    const message =
      (errObj && errObj.message) || `Ordering service error (${response.status})`;
    const code = (errObj && errObj.code) || 'QR_API_ERROR';
    throw new QrApiError(message, response.status, code, errObj?.details ?? null);
  }

  return payload;
}

export function formatInr(amount: number | string): string {
  const num = Number(amount ?? 0);
  return `₹${new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number.isNaN(num) ? 0 : num)}`;
}

// =========================================================================
// QR Lobby & Shared Table Session APIs
// =========================================================================

export async function lookupQrTableStatus(tableNumber: string): Promise<QrTableLookupResponse> {
  const qs = new URLSearchParams({ tableNumber: tableNumber.trim() }).toString();
  return qrApiRequest<QrTableLookupResponse>(`/api/v1/qr/tables/lookup?${qs}`);
}

export async function createQrSessionRequest(payload: {
  tableNumber: string;
  guestCount: number;
  customer: { name: string; email: string; phone: string };
}): Promise<QrSessionEntryResponse> {
  return qrApiRequest<QrSessionEntryResponse>('/api/v1/qr/sessions', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function joinQrSessionRequest(payload: {
  tableNumber: string;
  displayName?: string;
}): Promise<QrSessionEntryResponse> {
  return qrApiRequest<QrSessionEntryResponse>('/api/v1/qr/sessions/join', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function fetchQrSessionStateRequest(
  participantToken: string,
  includeMenu = true
): Promise<{ state: QrSessionSnapshot; menu?: QrSessionEntryResponse['menu'] }> {
  const qs = includeMenu ? '' : '?includeMenu=false';
  return qrApiRequest(`/api/v1/qr/session/state${qs}`, {
    headers: { 'X-Participant-Token': participantToken },
  });
}

export async function addSharedCartItemRequest(
  participantToken: string,
  payload: {
    menuItemId: string;
    variantId?: string | null;
    addonIds?: string[];
    quantity: number;
    notes?: string | null;
    expectedCartVersion?: number;
  }
): Promise<{ state: QrSessionSnapshot }> {
  return qrApiRequest('/api/v1/qr/session/cart/items', {
    method: 'POST',
    headers: { 'X-Participant-Token': participantToken },
    body: JSON.stringify(payload),
  });
}

export async function updateSharedCartItemRequest(
  participantToken: string,
  cartItemId: string,
  payload: {
    quantity: number;
    expectedVersion?: number;
    expectedCartVersion?: number;
  }
): Promise<{ state: QrSessionSnapshot }> {
  return qrApiRequest(`/api/v1/qr/session/cart/items/${encodeURIComponent(cartItemId)}`, {
    method: 'PATCH',
    headers: { 'X-Participant-Token': participantToken },
    body: JSON.stringify(payload),
  });
}

export async function clearSharedCartRequest(
  participantToken: string,
  expectedCartVersion?: number
): Promise<{ state: QrSessionSnapshot }> {
  return qrApiRequest('/api/v1/qr/session/cart', {
    method: 'DELETE',
    headers: { 'X-Participant-Token': participantToken },
    body: JSON.stringify(expectedCartVersion !== undefined ? { expectedCartVersion } : {}),
  });
}

export async function submitSharedCartOrderRequest(
  participantToken: string,
  payload: { notes?: string | null; expectedCartVersion?: number }
): Promise<{ order: TrackedOrder | null; state: QrSessionSnapshot }> {
  return qrApiRequest('/api/v1/qr/session/submit', {
    method: 'POST',
    headers: { 'X-Participant-Token': participantToken },
    body: JSON.stringify(payload),
  });
}

// =========================================================================
// Centralized Live Public / QR Menu Catalog API (ETag + Real-Time Sync)
// =========================================================================

export async function fetchPublicMenuRequest(
  channel: 'public' | 'qr' = 'public',
  options?: { etag?: string | null; search?: string; foodType?: string }
): Promise<{
  notModified: boolean;
  etag: string | null;
  data: PublicMenuApiResponse | null;
}> {
  const qs = new URLSearchParams({ channel });
  if (options?.search?.trim()) qs.set('search', options.search.trim());
  if (options?.foodType && options.foodType !== 'ALL') qs.set('foodType', options.foodType);

  const normalizedPath = `/api/public/menu?${qs.toString()}`;
  const configured = import.meta.env?.VITE_HMS_API_URL?.replace(/\/$/, '') || '';
  const primaryUrl = `${configured}${normalizedPath}`;
  const canTryLocalDirectPort =
    !configured &&
    typeof window !== 'undefined' &&
    isLocalNetworkHost(window.location.hostname);

  const headers = new Headers();
  if (options?.etag) {
    headers.set('If-None-Match', options.etag);
  }

  let response: Response;
  try {
    response = await fetch(primaryUrl, { headers, cache: 'no-cache' });
  } catch {
    if (!canTryLocalDirectPort) {
      throw new QrApiError(
        'Unable to reach the restaurant menu server. Please check your connection and retry.',
        0,
        'NETWORK_UNREACHABLE'
      );
    }
    const fallbackUrl = `${getDirectFallbackBase()}${normalizedPath}`;
    try {
      response = await fetch(fallbackUrl, { headers, cache: 'no-cache' });
    } catch {
      throw new QrApiError(
        'Unable to reach the restaurant menu server. Please check your connection and retry.',
        0,
        'NETWORK_UNREACHABLE'
      );
    }
  }

  if (response.status === 304) {
    return {
      notModified: true,
      etag: response.headers.get('etag') || options?.etag || null,
      data: null,
    };
  }

  const contentType = response.headers.get('content-type') || '';
  if (response.ok && !contentType.includes('application/json') && !configured) {
    const fallbackUrl = `${getDirectFallbackBase()}${normalizedPath}`;
    if (fallbackUrl !== primaryUrl && canTryLocalDirectPort) {
      try {
        response = await fetch(fallbackUrl, { headers, cache: 'no-cache' });
      } catch {
        throw new QrApiError(
          'Unable to reach the restaurant menu server. Please check your connection and retry.',
          0,
          'NETWORK_UNREACHABLE'
        );
      }
    } else {
      throw new QrApiError('Menu API unavailable on static host.', 503, 'BACKEND_UNAVAILABLE');
    }
  }

  if (response.status === 304) {
    return {
      notModified: true,
      etag: response.headers.get('etag') || options?.etag || null,
      data: null,
    };
  }

  const finalType = response.headers.get('content-type') || '';
  const payload = finalType.includes('application/json') ? await response.json() : null;

  if (!response.ok) {
    const errObj = payload && typeof payload === 'object' ? payload.error : null;
    throw new QrApiError(
      (errObj && errObj.message) || `Unable to load menu (${response.status}).`,
      response.status,
      (errObj && errObj.code) || 'MENU_API_ERROR',
      errObj?.details ?? null
    );
  }

  const data = (payload?.data || payload) as PublicMenuApiResponse;
  return {
    notModified: false,
    etag: response.headers.get('etag') || (data?.menuVersion ? `"${data.menuVersion}"` : null),
    data,
  };
}
