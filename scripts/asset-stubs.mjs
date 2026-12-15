/**
 * Lets plain Node (tsx) import the homepage components for
 * scripts/generate-static.mts, which renders them to public/index.md.
 *
 * Vite turns a stylesheet import into nothing and an image import into its
 * address. Node has no idea what either is, so these hooks do the same: a
 * stylesheet becomes an empty module and an image its source path. Only the
 * words are read from the render, so neither value reaches the output.
 */
import { register } from 'node:module';

register('./asset-stubs-hooks.mjs', import.meta.url);
