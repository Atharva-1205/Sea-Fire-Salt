import { useCallback, useEffect, useRef, useState } from 'react';
import {
  fetchPublicMenuRequest,
  getPublicWsUrl,
  QrApiError,
} from './orderApi';
import type { PublicMenuApiResponse } from '../types/order';

interface CachedPublicMenuEntry {
  etag: string | null;
  data: PublicMenuApiResponse;
}

const CACHE_KEY_PREFIX = 'sfs_synced_menu_cache_v2:';

function readCachedMenu(channel: 'public' | 'qr'): CachedPublicMenuEntry | null {
  try {
    const raw = localStorage.getItem(`${CACHE_KEY_PREFIX}${channel}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachedPublicMenuEntry;
    if (parsed && parsed.data && Array.isArray(parsed.data.categories)) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

function writeCachedMenu(channel: 'public' | 'qr', entry: CachedPublicMenuEntry) {
  try {
    localStorage.setItem(`${CACHE_KEY_PREFIX}${channel}`, JSON.stringify(entry));
  } catch {
    // Ignore storage quota errors
  }
}

/**
 * Synchronizes a website menu channel (`public` or `qr`) with the centralized RMS backend.
 * Uses conditional ETag revalidation (`If-None-Match`), live `/ws/public` notifications,
 * window focus/visibility refresh, and explicit error states when the backend is unreachable.
 */
export function useSyncedPublicMenu(
  channel: 'public' | 'qr',
  enabled = true
) {
  const cachedInitial = enabled ? readCachedMenu(channel) : null;
  const etagRef = useRef<string | null>(cachedInitial?.etag ?? null);
  const cachedDataRef = useRef<PublicMenuApiResponse | null>(cachedInitial?.data ?? null);
  const hasVerifiedLiveRef = useRef(false);

  const [menu, setMenu] = useState<PublicMenuApiResponse | null>(null);
  const [loading, setLoading] = useState(enabled);
  const [error, setError] = useState('');
  const [wsConnected, setWsConnected] = useState(false);

  const refreshMenu = useCallback(
    async (options?: { forceFresh?: boolean; silent?: boolean }) => {
      if (!enabled) return;
      if (!options?.silent && !hasVerifiedLiveRef.current) {
        setLoading(true);
      }

      try {
        const res = await fetchPublicMenuRequest(channel, {
          etag: options?.forceFresh ? null : etagRef.current,
        });

        if (res.notModified) {
          hasVerifiedLiveRef.current = true;
          if (cachedDataRef.current) {
            setMenu(cachedDataRef.current);
          }
          setError('');
          return;
        }

        if (res.data) {
          hasVerifiedLiveRef.current = true;
          etagRef.current = res.etag;
          cachedDataRef.current = res.data;
          writeCachedMenu(channel, { etag: res.etag, data: res.data });
          setMenu(res.data);
          setError('');
        }
      } catch (err) {
        const message =
          err instanceof QrApiError
            ? err.message
            : 'Unable to load menu items from the restaurant server.';
        if (!hasVerifiedLiveRef.current || !options?.silent) {
          setError(message);
        }
      } finally {
        setLoading(false);
      }
    },
    [channel, enabled]
  );

  useEffect(() => {
    if (!enabled) {
      setLoading(false);
      return undefined;
    }

    let active = true;
    let ws: WebSocket | null = null;
    let connectTimer: number | null = null;
    let reconnectTimer: number | null = null;
    let pingTimer: number | null = null;
    let retryCount = 0;

    void refreshMenu({ forceFresh: false });

    const connectWs = () => {
      if (!active) return;
      let sock: WebSocket;
      try {
        sock = new WebSocket(getPublicWsUrl());
      } catch {
        setWsConnected(false);
        return;
      }
      ws = sock;

      sock.onopen = () => {
        if (!active) {
          if (sock.readyState === WebSocket.OPEN) {
            sock.close(1000, 'Cleanup');
          }
          return;
        }
        retryCount = 0;
        setWsConnected(true);
        pingTimer = window.setInterval(() => {
          if (sock.readyState === WebSocket.OPEN) {
            sock.send(JSON.stringify({ type: 'ping' }));
          }
        }, 20000);
      };

      sock.onmessage = (ev) => {
        if (!active) return;
        try {
          const msg = JSON.parse(String(ev.data)) as { event?: string };
          if (msg.event === 'menu:updated') {
            void refreshMenu({ forceFresh: true, silent: true });
          }
        } catch {
          // Ignore malformed WS messages
        }
      };

      sock.onclose = () => {
        if (pingTimer) {
          window.clearInterval(pingTimer);
          pingTimer = null;
        }
        if (!active) return;
        setWsConnected(false);
        const delay = Math.min(15000, 1500 * Math.pow(2, Math.min(retryCount, 3)));
        retryCount += 1;
        reconnectTimer = window.setTimeout(connectWs, delay);
      };
    };

    // Slight defer avoids aborting mid-handshake under React StrictMode double-mount
    connectTimer = window.setTimeout(connectWs, 35);

    const handleVisibilityOrFocus = () => {
      if (!active || document.visibilityState === 'hidden') return;
      void refreshMenu({ silent: true });
    };

    window.addEventListener('focus', handleVisibilityOrFocus);
    window.addEventListener('online', handleVisibilityOrFocus);
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);

    const pollTimer = window.setInterval(() => {
      if (active) void refreshMenu({ silent: true });
    }, 60000);

    return () => {
      active = false;
      window.removeEventListener('focus', handleVisibilityOrFocus);
      window.removeEventListener('online', handleVisibilityOrFocus);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
      window.clearInterval(pollTimer);
      if (connectTimer) window.clearTimeout(connectTimer);
      if (pingTimer) window.clearInterval(pingTimer);
      if (reconnectTimer) window.clearTimeout(reconnectTimer);
      if (ws && ws.readyState === WebSocket.OPEN) {
        try {
          ws.close(1000, 'Cleanup');
        } catch {
          // ignore
        }
      }
    };
  }, [enabled, refreshMenu]);

  return {
    menu,
    loading,
    error,
    wsConnected,
    refreshMenu,
  };
}

