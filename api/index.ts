import type { Request, Response } from 'express';
import { createApiApp } from '../server/apiApp.ts';

const app = createApiApp({ mountAtRootAlso: true });

export default function handler(req: Request, res: Response) {
  const rawUrl = req.url || '/';
  try {
    const parsed = new URL(rawUrl, 'http://localhost');
    const capturedPath = parsed.searchParams.get('__path');
    if (capturedPath !== null) {
      parsed.searchParams.delete('__path');
      const cleanPath = capturedPath.replace(/^\/+/, '');
      if (
        parsed.pathname === '/api/index' ||
        parsed.pathname === '/api/index.ts' ||
        parsed.pathname === '/api'
      ) {
        parsed.pathname = cleanPath ? `/api/${cleanPath}` : '/api';
      }
      const qs = parsed.searchParams.toString();
      req.url = qs ? `${parsed.pathname}?${qs}` : parsed.pathname;
    }
  } catch {
    // Keep original req.url if URL normalization fails
  }

  return app(req, res);
}
