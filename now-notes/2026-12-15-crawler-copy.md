Status: Built, PR open on claude/aeo-decisions-2026-12-15. The hidden crawler copy in index.html is now the visible homepage in plain HTML, converted mechanically from the same desktop tree as public/index.md, with the same words in the same order and no new or reworded words; generate:check keeps it in sync and a test compares its words with the page's and with index.md.
Changed: scripts/markdown-mirror.ts (markupToPlainHtml), scripts/generate-static.mts (prerenderBlock), index.html (regenerated), src/content/__tests__/markdown-mirror.test.ts, CLAUDE.md.
Next: after merge, check a production fetch of https://www.krishraja.com without JavaScript shows the homepage's words inside #root.
North Star check (2026-12-15): holds.
