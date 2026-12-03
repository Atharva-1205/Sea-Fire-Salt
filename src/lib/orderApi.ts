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

