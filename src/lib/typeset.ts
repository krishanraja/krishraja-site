/**
 * A feed's title in the site's own punctuation. The words are the publisher's and stay as they
 * are; a straight quote mark from the feed is drawn as the curly one it stands for, so it does
 * not sit beside a headline that has the real thing. Our own copy is written curly in src/content.
 */
export const typeset = (text: string): string =>
  text
    .replace(/(^|[\s(\[\u201C])'(?=\d0s\b)/g, '$1\u2019')
    .replace(/(^|[\s(\[\u201C])'(?=\S)/g, '$1\u2018')
    .replace(/'/g, '\u2019')
    .replace(/(^|[\s(\[\u2018])"(?=\S)/g, '$1\u201C')
    .replace(/"/g, '\u201D');
