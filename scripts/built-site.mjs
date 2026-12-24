/**
 * The built site in a real browser, for the checks that open it on a phone.
 *
 * Serves dist/ from this process on a free port, so a check needs no server of its own and
 * cannot be pointed at an old one. Run `npm run build` first.
 */
import { existsSync } from 'node:fs';
import { chromium, devices } from 'playwright';
import { preview } from 'vite';

/** Every phone the site must work on. */
export const phones = [
  ['Pixel 7', devices['Pixel 7']],
  ['iPhone 13', devices['iPhone 13']],
  ['iPhone SE', devices['iPhone SE']],
  [
    // Chrome for Android with "Request desktop site" on: a ~980px virtual
    // viewport, a desktop UA, and a finger for a pointer.
    'Android, desktop-site mode',
    {
      viewport: { width: 980, height: 1750 },
      isMobile: true,
      hasTouch: true,
      userAgent:
        'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36',
    },
  ],
];

// Cloud sessions carry one browser at this path. Anywhere else Playwright finds its own.
const SESSION_BROWSER = '/opt/pw-browsers/chromium';

export const launch = (options = {}) => {
  const executablePath = process.env.CHROMIUM_PATH ?? (existsSync(SESSION_BROWSER) ? SESSION_BROWSER : undefined);
  return chromium.launch({ ...options, executablePath });
};

export async function serveBuild() {
  const server = await preview({ configFile: false, logLevel: 'silent', preview: { host: '127.0.0.1', port: 0 } });
  return { origin: `http://127.0.0.1:${server.httpServer.address().port}`, close: () => server.close() };
}
