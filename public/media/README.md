# Generated media

`deck/`, `brands/`, `sessions/` and `appearances/` are produced by `npm run media` from the
masters in `public/files/`. Do not edit these by hand; the next run overwrites them.

`home/` holds images and one film placed by hand for the homepage and the profile pages, and
`thumbs/` holds the fifteen designed In public thumbnails. No script makes either.

The work list comes from `src/content/deck.ts`, `src/content/lessons.ts`
(attendee logos and session covers) and `src/content/appearances.ts`, so adding an entry there
and rerunning is the whole process for adding a slide, a logo or an appearance.

Appearance captures are only emitted for records the content index marks
`approved`. The script throws on anything else.

`recipes.json` records what each derivative was built from beyond its
source file, which is how `--check` notices a crop that was edited in the
content layer and never applied. A master mtime cannot see that.
