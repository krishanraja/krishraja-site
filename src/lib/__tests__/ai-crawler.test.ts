import { describe, expect, it } from 'vitest';
import { AI_CRAWLERS, classifyCrawler, crawlerVisit } from '../ai-crawler';

describe('classifyCrawler', () => {
  const cases: [string, string | null][] = [
    ['Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; OAI-SearchBot/1.0; +https://openai.com/searchbot', 'oai-searchbot'],
    ['Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; ChatGPT-User/1.0; +https://openai.com/bot', 'chatgpt-user'],
    ['Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; GPTBot/1.2; +https://openai.com/gptbot', 'gptbot'],
    ['Mozilla/5.0 (compatible; Claude-SearchBot/1.0)', 'claude-searchbot'],
    ['Mozilla/5.0 (compatible; Claude-User/1.0)', 'claude-user'],
    ['Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; ClaudeBot/1.0; +claudebot@anthropic.com)', 'claudebot'],
    ['Mozilla/5.0 (compatible; Perplexity-User/1.0)', 'perplexity-user'],
    ['Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; PerplexityBot/1.0)', 'perplexitybot'],
    ['Mozilla/5.0 (Linux; Android 5.0) AppleWebKit/537.36 (KHTML, like Gecko) Mobile Safari/537.36 (compatible; Bytespider)', 'bytespider'],
    ['Mozilla/5.0 (Macintosh) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17 Safari/605.1.15 (Applebot/0.1)', 'applebot'],
    ['meta-externalagent/1.1 (+https://developers.facebook.com/docs/sharing/webmasters/crawler)', 'meta-externalagent'],
    ['CCBot/2.0 (https://commoncrawl.org/faq/)', 'ccbot'],
    ['Mozilla/5.0 (compatible; DeepSeekBot/1.0)', 'deepseekbot'],
    ['Mozilla/5.0 (compatible; xAI-Bot/1.0)', 'xai'],
    ['Mozilla/5.0 (compatible; GrokBot/1.0)', 'xai'],
    ['Mozilla/5.0 (compatible; MistralAI-User/1.0)', 'mistral'],
    ['DuckAssistBot/1.2 (+http://duckduckgo.com/duckassistbot.html)', 'duckassist'],
    ['Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36', null],
    ['Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)', null],
    ['', null],
  ];
  it.each(cases)('%s -> %s', (ua, slug) => expect(classifyCrawler(ua)).toBe(slug));

  it('is case-insensitive', () => expect(classifyCrawler('gptbot/1.0')).toBe('gptbot'));
  it('handles a missing header', () => expect(classifyCrawler(null)).toBeNull());

  it('names the search and user agents before the training crawler of the same company', () => {
    const order = AI_CRAWLERS.map(([slug]) => slug);
    expect(order.indexOf('oai-searchbot')).toBeLessThan(order.indexOf('gptbot'));
    expect(order.indexOf('claude-user')).toBeLessThan(order.indexOf('claudebot'));
    expect(order.indexOf('perplexity-user')).toBeLessThan(order.indexOf('perplexitybot'));
  });

  it('counts the sixteen agreed slugs and nothing else', () => {
    expect(AI_CRAWLERS.map(([s]) => s)).toEqual([
      'oai-searchbot', 'chatgpt-user', 'gptbot', 'claude-searchbot', 'claude-user', 'claudebot',
      'perplexity-user', 'perplexitybot', 'bytespider', 'applebot', 'meta-externalagent', 'ccbot',
      'deepseekbot', 'xai', 'mistral', 'duckassist',
    ]);
  });
});

describe('crawlerVisit', () => {
  it('sends host, path and slug only', () => {
    expect(crawlerVisit('https://WWW.krishraja.com:443/executive-profile.md?utm=x#top', 'GPTBot/1.2')).toEqual({
      host: 'www.krishraja.com',
      path: '/executive-profile.md',
      bot: 'gptbot',
    });
  });
  it('drops the port and caps the path at 300 characters', () => {
    const visit = crawlerVisit('http://localhost:8080/' + 'a'.repeat(400), 'ClaudeBot/1.0');
    expect(visit?.host).toBe('localhost');
    expect(visit?.path.length).toBe(300);
  });
  it('is null for people', () => expect(crawlerVisit('https://www.krishraja.com/', 'Mozilla/5.0 Chrome/131')).toBeNull());
});
