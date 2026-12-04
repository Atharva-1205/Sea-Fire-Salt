import net from 'node:net';
import type { IncomingMessage, ServerResponse } from 'node:http';
import type { ProxyOptions } from 'vite';
import { createLogger, defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const apiTarget = process.env.VITE_HMS_API_URL || 'http://127.0.0.1:4000';

const viteLogger = createLogger();
const originalLoggerError = viteLogger.error.bind(viteLogger);
viteLogger.error = (msg, options) => {
  const errCode = (options?.error as NodeJS.ErrnoException | undefined)?.code;
  if (
    typeof msg === 'string' &&
    msg.includes('ws proxy socket error') &&
    (errCode === 'ECONNABORTED' || errCode === 'ECONNRESET' || errCode === 'EPIPE')
  ) {
    return;
  }
  originalLoggerError(msg, options);
};

function checkLocalBackendReachable(targetUrl: string): Promise<boolean> {
  let parsed;
  try {
    parsed = new URL(targetUrl);
  } catch {
    return Promise.resolve(true);
  }

  const isLocalHost =
    parsed.hostname === '127.0.0.1' ||
    parsed.hostname === 'localhost' ||
    parsed.hostname === '::1';
  if (!isLocalHost) return Promise.resolve(true);

  const port = Number(parsed.port) || (parsed.protocol === 'https:' ? 443 : 80);
  return new Promise<boolean>((resolve) => {
    const socket = net.createConnection({ host: parsed.hostname, port });
    const settle = (ok: boolean) => {
      socket.removeAllListeners();
      socket.destroy();
      resolve(ok);
    };
    socket.setTimeout(150);
    socket.once('connect', () => settle(true));
    socket.once('timeout', () => settle(false));
    socket.once('error', () => settle(false));
  });
}

function createApiProxy() {
  return {
    '/api': {
      target: apiTarget,
      changeOrigin: true,
      async bypass(req: IncomingMessage, res?: ServerResponse) {
        if (!res) return undefined;
        const reachable = await checkLocalBackendReachable(apiTarget);
        if (reachable) return undefined;

        // Return clean 503 JSON so UI renders explicit API error & Retry instead of proxy noise
        res.statusCode = 503;
        res.setHeader('Content-Type', 'application/json');
        res.end(
          JSON.stringify({
            ok: false,
            error: {
              code: 'HMS_OFFLINE',
              message:
                'Unable to reach the restaurant menu server. Please check your connection and retry.',
            },
          })
        );
        return req.url;
      },
    },
    '/uploads': {
      target: apiTarget,
      changeOrigin: true,
    },
    '/ws': {
      target: apiTarget,
      ws: true,
      changeOrigin: true,
      configure: ((proxy) => {
        proxy.on('error', (err: NodeJS.ErrnoException, _req, res) => {
          if (
            err.code === 'ECONNABORTED' ||
            err.code === 'ECONNRESET' ||
            err.code === 'EPIPE' ||
            err.code === 'ECONNREFUSED'
          ) {
            if (res && 'destroy' in res && typeof res.destroy === 'function') {
              res.destroy();
            }
          }
        });
      }) as ProxyOptions['configure'],
    },
  };
}

export default defineConfig({
  customLogger: viteLogger,
  plugins: [react()],
  server: {
    port: 5174,
    proxy: createApiProxy(),
  },
  preview: {
    port: 5174,
    proxy: createApiProxy(),
  },
});
