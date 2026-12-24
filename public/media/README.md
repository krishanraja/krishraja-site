# Generated media

`deck/`, `brands/` and `appearances/` are produced by `npm run media` from the masters in
`public/files/`. Do not edit these by hand; the next run overwrites them.

`thumbs/` is rendered from `public/files/thumbs/` by `scripts/render-thumbs.cjs`; its header says
how. `home/` holds images and a video placed by hand for the homepage and the profile pages, and
no script makes them.

The work list comes from `src/content/deck.ts`, `src/content/lessons.ts`
(attendee logos) and `src/content/appearances.ts`, so adding an entry there
and rerunning is the whole process for adding a slide, a logo or an appearance.

Appearance captures are only emitted for records the content index marks
`approved`. The script throws on anything else.

`recipes.json` records what each derivative was built from beyond its
source file, which is how `--check` notices a crop that was edited in the
content layer and never applied. A master mtime cannot see that.
