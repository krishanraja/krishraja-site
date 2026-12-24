import { afterEach, describe, expect, it, vi } from 'vitest';
import handler, { parse } from '../../../api/live.js';

// The shape of the two feeds, with invented titles. `signed` is the part of a picture's
// address that a browser is refused.
const signed = '$s_!aBcD!,w_1456,c_limit,f_auto,q_auto:good,fl_progressive:steep';
const post = (title: string, day: number) => `<item>
  <title><![CDATA[${title}]]></title>
  <description><![CDATA[Under the hood | A short line]]></description>
  <link>https://home.makeyourmindup.ai/p/${day}</link>
  <pubDate>Wed, 0${day} Nov 2026 10:00:00 GMT</pubDate>
  <content:encoded><![CDATA[<img src="https://substackcdn.com/image/fetch/${signed}/https%3A%2F%2Fexample.com%2F${day}.png">]]></content:encoded>
</item>`;
const titles = ['Who signs off the agent', 'The price of a wrong answer', 'What the board asked first', 'Nobody reads the policy'];
const posts = `<rss><channel>${titles.map((title, i) => post(title, i + 1)).join('')}</channel></rss>`;
const videos = `<feed><entry><yt:videoId>video-one</yt:videoId><title>${titles[1]}</title></entry></feed>`;

/** The function's answer, with each feed answering as given. */
async function live(feed: { ok: boolean; text?: string }, youtube: { ok: boolean; text?: string }) {
  vi.stubGlobal('fetch', async (url: string) => {
    const { ok, text = '' } = url.includes('youtube.com') ? youtube : feed;
    return { ok, status: ok ? 200 : 404, text: async () => text };
  });
  const answer = { status: 0, cache: '', body: undefined as unknown };
  const res = {
    setHeader: (_name: string, value: string) => { answer.cache = value; },
    status: (code: number) => { answer.status = code; return res; },
    json: (body: unknown) => { answer.body = body; },
  };
  await handler({}, res);
  return answer;
}

afterEach(() => vi.unstubAllGlobals());

describe('GET /api/live', () => {
  it('every piece still has a picture a browser can open when the video feed is down', async () => {
    // 11 November 2026: the video feed answered 404 and no piece had a picture.
    const { status, body } = await live({ ok: true, text: posts }, { ok: false });
    expect(status).toBe(200);
    const pieces = body as { title: string; image?: string; video?: string }[];
    expect(pieces.map((p) => p.title)).toEqual(titles);
    for (const [i, piece] of pieces.entries()) {
      expect(piece.video).toBeUndefined();
      expect(piece.image).toBe(
        `https://substackcdn.com/image/fetch/w_800,c_limit,f_auto,q_auto:good/https%3A%2F%2Fexample.com%2F${i + 1}.png`,
      );
    }
  });

  it('a video goes to the piece with its title and to no other', () => {
    expect(parse(posts, videos).map((p) => p.video)).toEqual([undefined, 'video-one', undefined, undefined]);
  });

  it('says it failed, and is not cached, when the main feed is down', async () => {
    // The page then keeps the list in src/content/home.ts.
    expect(await live({ ok: false }, { ok: true, text: videos })).toMatchObject({ status: 502, cache: 'no-store' });
  });
});
