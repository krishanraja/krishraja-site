/**
 * Which AI crawler, if any, sent a request. Pure, so middleware.ts and the
 * test suite share one table.
 *
 * Checked in this order and the first match wins: a search or user-triggered
 * agent is named before the training crawler of the same company, so
 * "OAI-SearchBot" is never counted as "GPTBot". The match is a
 * case-insensitive substring of the user agent. Google-Extended is a
 * robots.txt token only and never appears in a user agent, so it is not here.
 *
 * The same table is used across Krish's sites; Control Center's crawler-visit
 * ingest accepts exactly these slugs.
 */
export const AI_CRAWLERS: ReadonlyArray<readonly [slug: string, needles: readonly string[]]> = [
  ['oai-searchbot', ['OAI-SearchBot']],
  ['chatgpt-user', ['ChatGPT-User']],
  ['gptbot', ['GPTBot']],
  ['claude-searchbot', ['Claude-SearchBot']],
  ['claude-user', ['Claude-User']],
  ['claudebot', ['ClaudeBot']],
  ['perplexity-user', ['Perplexity-User']],
  ['perplexitybot', ['PerplexityBot']],
  ['bytespider', ['Bytespider']],
  ['applebot', ['Applebot']],
  ['meta-externalagent', ['meta-externalagent']],
  ['ccbot', ['CCBot']],
  ['deepseekbot', ['DeepSeek']],
  ['xai', ['xAI', 'Grok']],
  ['mistral', ['MistralAI-User']],
  ['duckassist', ['DuckAssistBot']],
];

const TABLE = AI_CRAWLERS.map(([slug, needles]) => [slug, needles.map((n) => n.toLowerCase())] as const);

/** The crawler's slug, or null for anything else (people included). */
export function classifyCrawler(userAgent: string | null | undefined): string | null {
  if (!userAgent) return null;
  const ua = userAgent.toLowerCase();
  for (const [slug, needles] of TABLE) {
    if (needles.some((n) => ua.includes(n))) return slug;
  }
  return null;
}

export interface CrawlerVisit {
  host: string;
  path: string;
  bot: string;
}

/**
 * The one row Control Center counts for a crawler's request, or null when the
 * request is not from a listed crawler. Counts only: the host (lowercase, no
 * port), the path (no query, at most 300 characters) and the slug. Never the
 * address, the full user agent, the query string or a cookie.
 */
export function crawlerVisit(url: string, userAgent: string | null | undefined): CrawlerVisit | null {
  const bot = classifyCrawler(userAgent);
  if (!bot) return null;
  const { hostname, pathname } = new URL(url);
  return { host: hostname.toLowerCase(), path: pathname.slice(0, 300), bot };
}
