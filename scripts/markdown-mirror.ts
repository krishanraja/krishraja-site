/**
 * Turns the static markup a page renders into Markdown, for the .md copies
 * answer engines read (public/index.md and one per profile page).
 *
 * The copy is mechanical: the same text nodes, in the same order, with only
 * Markdown punctuation added for headings, lists, links and emphasis. Nothing
 * is written for it, and nothing is shown only to a bot. Text the page hides
 * from everyone (aria-hidden, the hidden attribute, the skip link that only
 * shows on keyboard focus) is left out, along with images, icons and media,
 * which carry no words a reader sees.
 *
 * The input is React's renderToStaticMarkup output, which is well formed, so a
 * small tokenizer is enough and no HTML parser dependency is needed.
 */

const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
const SKIP = new Set(['script', 'style', 'svg', 'video', 'audio', 'canvas', 'noscript', 'template', 'picture', 'iframe']);
const BLOCK = new Set([
  'address', 'article', 'aside', 'blockquote', 'dd', 'div', 'dl', 'dt', 'fieldset', 'figcaption', 'figure', 'footer',
  'form', 'header', 'main', 'nav', 'ol', 'p', 'section', 'table', 'tr', 'ul', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'li',
]);

export interface Token {
  kind: 'open' | 'close' | 'text';
  tag?: string;
  attrs?: Record<string, string>;
  text?: string;
}

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', '#39': "'", '#x27': "'" };

export const decode = (s: string): string =>
  s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e: string) => {
    if (e in ENTITIES) return ENTITIES[e];
    if (e[0] === '#') return String.fromCodePoint(e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10));
    return m;
  });

export const tokenize = (html: string): Token[] => {
  const tokens: Token[] = [];
  const re = /<!--[\s\S]*?-->|<\/([a-zA-Z][\w-]*)\s*>|<([a-zA-Z][\w-]*)((?:\s+[^\s=/>]+(?:="[^"]*")?)*)\s*(\/?)>|([^<]+)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(html))) {
    if (m[1]) tokens.push({ kind: 'close', tag: m[1].toLowerCase() });
    else if (m[2]) {
      const attrs: Record<string, string> = {};
      for (const a of m[3].matchAll(/([^\s=/>]+)(?:="([^"]*)")?/g)) attrs[a[1].toLowerCase()] = decode(a[2] ?? '');
      const tag = m[2].toLowerCase();
      tokens.push({ kind: 'open', tag, attrs });
      if (m[4] || VOID.has(tag)) tokens.push({ kind: 'close', tag });
    } else if (m[5]) tokens.push({ kind: 'text', text: decode(m[5]) });
  }
  return tokens;
};

/** True for an element nobody sees, so neither the copy nor the test reads it. */
export const isHidden = (tag: string, attrs: Record<string, string>): boolean =>
  SKIP.has(tag) ||
  attrs['aria-hidden'] === 'true' ||
  'hidden' in attrs ||
  /(^|\s)skip-link(\s|$)/.test(attrs.class ?? '');

/**
 * The visible tokens only: every hidden subtree removed. Where two pieces of
 * text meet across a tag with no space between them and the second starts a
 * new capitalised word ("channel" then "Subscribe" in separate elements), a
 * space is put back, because the page lays them out apart.
 */
export const visibleTokens = (html: string): Token[] => {
  const out: Token[] = [];
  let depth = 0;
  let last = '';
  let crossed = false;
  for (const t of tokenize(html)) {
    if (depth > 0) {
      if (t.kind === 'open') depth++;
      else if (t.kind === 'close') depth--;
      continue;
    }
    if (t.kind === 'open' && isHidden(t.tag!, t.attrs!)) { depth = 1; crossed = true; continue; }
    if (t.kind !== 'text') { crossed = true; out.push(t); continue; }
    const text = crossed && /[\p{L}\p{N}.!?)]$/u.test(last) && /^\p{Lu}/u.test(t.text!) ? ' ' + t.text! : t.text!;
    out.push({ kind: 'text', text });
    last = text;
    crossed = false;
  }
  return out;
};

const squash = (s: string) => s.replace(/\s+/g, ' ');

// Markdown punctuation that would otherwise change the meaning of a word.
const escapeMd = (s: string) => s.replace(/([\\`*_[\]])/g, '\\$1');

/**
 * Markdown for a rendered page. `base` is the page's own address: relative
 * links and #anchors resolve against it, so the copy works wherever it is read.
 */
export const markupToMarkdown = (html: string, base: string): string => {
  const blocks: string[] = [];
  let line = '';
  const links: { href: string; start: number }[] = [];
  const strong: number[] = [];
  // Wraps line[start + 1..] in brackets or asterisks, with the whitespace the
  // page had around it moved outside, so `[a]` and `**b**` never touch a word.
  const wrap = (start: number, make: (inner: string) => string) => {
    const before = line.slice(0, start);
    const inner = squash(line.slice(start + 1)).trim();
    line = inner ? before + (/\S$/.test(before) && !/[([]$/.test(before) ? ' ' : '') + make(inner) + ' ' : before;
  };
  const lists: number[] = [];

  const flush = () => {
    const text = line.replace(/[ \t]+/g, ' ').replace(/ *\n */g, '\n').trim();
    if (text && !/^(#+|-)$/.test(text)) blocks.push(text);
    line = '';
  };
  const absolute = (href: string) => (/^(mailto:|tel:)/i.test(href) ? href : new URL(href, base).href);

  // A link that wraps a whole card (date, heading, line) stays one link: its
  // blocks become spaces inside the brackets instead of new paragraphs.
  const inLink = () => links.some((l) => l.start >= 0);

  for (const t of visibleTokens(html)) {
    if (t.kind === 'text') {
      line += escapeMd(squash(t.text!));
      continue;
    }
    const tag = t.tag!;
    const block = BLOCK.has(tag);
    if (t.kind === 'open') {
      if (tag === 'br') { line += inLink() ? ' ' : '\n'; continue; }
      if (block && inLink()) { line += ' '; continue; }
      if (block) flush();
      if (/^h[1-6]$/.test(tag)) line = '#'.repeat(Number(tag[1])) + ' ';
      else if (tag === 'li') line = '  '.repeat(Math.max(0, lists.length - 1)) + '- ';
      else if (tag === 'ul' || tag === 'ol') lists.push(0);
      else if (tag === 'strong' || tag === 'b') { strong.push(line.length); line += '*'; }
      else if (tag === 'a' && t.attrs!.href) { links.push({ href: absolute(t.attrs!.href), start: line.length }); line += '['; }
      else if (tag === 'a') links.push({ href: '', start: -1 });
      else if (/^(button|label|td|th)$/.test(tag)) line += ' ';
    } else {
      if (block && inLink()) { line += ' '; continue; }
      if ((tag === 'strong' || tag === 'b') && strong.length) wrap(strong.pop()!, (inner) => `**${inner}**`);
      else if (tag === 'a') {
        const link = links.pop();
        if (link && link.start >= 0) wrap(link.start, (inner) => `[${inner}](${link.href})`);
      } else if (tag === 'ul' || tag === 'ol') lists.pop();
      else if (/^(button|label|td|th)$/.test(tag)) line += ' ';
      if (block) flush();
    }
  }
  flush();
  return blocks.join('\n\n') + '\n';
};

/** The words a reader sees on the rendered page, in order. */
export const visibleWords = (html: string): string[] =>
  visibleTokens(html)
    .map((t) => (t.kind === 'text' ? t.text! : BLOCK.has(t.tag!) || /^(a|b|br|button|label|strong|td|th)$/.test(t.tag!) ? ' ' : ''))
    .join('')
    .split(/\s+/)
    .filter(Boolean);

// The tags the crawler copy keeps: structure, links and emphasis. Everything
// else (spans, images, icons, classes, handlers) is left out; its text stays.
const KEEP = new Set(['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p', 'ul', 'ol', 'li', 'nav', 'section', 'header', 'footer', 'blockquote', 'strong', 'b', 'em', 'br']);
const escapeHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/**
 * Plain HTML for a rendered page: the same visible text, in the same order,
 * with only headings, paragraphs, lists, links and emphasis kept. It is the
 * homepage's crawler copy in index.html, so a crawler that does not run
 * JavaScript reads the words people see and nothing else. Every other block
 * becomes a div and every control becomes a span with a space either side,
 * so `visibleWords` reads the same words from it as from the page.
 */
export const markupToPlainHtml = (html: string): string => {
  let out = '';
  const open: string[] = [];
  for (const t of visibleTokens(html)) {
    if (t.kind === 'text') { out += escapeHtml(t.text!); continue; }
    const tag = t.tag!;
    if (t.kind === 'open') {
      if (tag === 'br') { out += '<br>'; continue; }
      const kept = tag === 'a' ? (t.attrs!.href ? `a href="${t.attrs!.href.replace(/&/g, '&amp;').replace(/"/g, '&quot;')}"` : 'a')
        : KEEP.has(tag) ? tag : BLOCK.has(tag) ? 'div' : /^(button|label|td|th)$/.test(tag) ? 'span' : '';
      open.push(kept.split(' ')[0]);
      if (kept === 'span') out += ' <span>';
      else if (kept) out += `<${kept}>`;
    } else {
      if (tag === 'br') continue;
      const kept = open.pop();
      if (kept === 'span') out += '</span> ';
      else if (kept) out += `</${kept}>`;
    }
  }
  // Elements left with no words (a logo list, an image frame) go, keeping the
  // break between the words either side of them.
  for (let before = ''; before !== out; ) {
    before = out;
    out = out.replace(/<(em)>\s*<\/em>|<([a-z0-9]+)(?: [^>]*)?>(\s*)<\/\2>/g, (_, em, _tag, space) => (em ? '' : space || ' '));
  }
  // The page lays out the text either side of every tag but em apart (a list
  // item, a label over its detail), so a reader that drops the tags without
  // laying them out must still find a space there, never two words run on.
  out = out
    .replace(/([^\s>])(<(?!\/?em>)[^>]+>)/g, '$1 $2')
    .replace(/(<(?!\/?em>)[^>]+>)([^\s<])/g, '$1 $2');
  // A space the page puts between words sits outside the tags, not inside.
  for (let before = ''; before !== out; ) {
    before = out;
    out = out.replace(/(<[a-z][^>]*>)( +)/g, '$2$1').replace(/( +)(<\/[a-z0-9]+>)/g, '$2$1');
  }
  return out.replace(/ {2,}/g, ' ');
};
