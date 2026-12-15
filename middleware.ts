/**
 * Counts AI crawler visits to krishraja.com for Control Center.
 *
 * Vercel Routing Middleware (the file convention for a non-Next project). It
 * never changes, delays or blocks a response: it returns nothing, so the
 * request carries on to the static file, and the count is posted afterwards
 * with waitUntil. Every error is swallowed. People are not counted, and for a
 * crawler only the host, the path and its slug are sent (src/lib/ai-crawler.ts).
 *
 * Server environment variables, never VITE_ ones:
 *   AEO_CRAWLER_TOKEN  required; when unset this does nothing
 *   AEO_CRAWLER_URL    optional override of the ingest address
 */
import { crawlerVisit } from './src/lib/ai-crawler';

const INGEST = 'https://controlcenter.krishraja.com/api/growth/crawler-visits';

type RequestContext = { waitUntil: (promise: Promise<unknown>) => void };

// Page addresses and the .md and .txt copies only: '/', any path with no dot
// outside the API and asset folders, and any .md or .txt file. Never scripts,
// styles, images, fonts, media or /api. The matcher cannot test the user
// agent, so the classifier does that before anything is sent.
export const config = {
  matcher: ['/', '/((?!(?:api|assets|media|files)(?:/|$))[^.]*)', '/(.*\\.(?:md|txt))'],
};

export default function middleware(request: Request, context?: RequestContext): void {
  try {
    const token = process.env.AEO_CRAWLER_TOKEN;
    if (!token) return;
    const visit = crawlerVisit(request.url, request.headers.get('user-agent'));
    if (!visit) return;
    const send = fetch(process.env.AEO_CRAWLER_URL || INGEST, {
      method: 'POST',
      headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
      body: JSON.stringify(visit),
    }).then(() => undefined, () => undefined);
    context?.waitUntil(send);
  } catch {
    // Counting must never cost a visitor their page.
  }
}
