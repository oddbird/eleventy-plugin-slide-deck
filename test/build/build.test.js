import path from 'node:path';
import { Eleventy } from '@11ty/eleventy';
import { describe, expect, it } from 'vitest';

const fixtures = path.join(import.meta.dirname, '../fixtures');

// Build the fixture site once, in memory. `toJSON()` writes no files.
// Run from the project root: WebC looks for `npm:` component imports
// in `./node_modules` of the current folder.
const elev = new Eleventy(path.join(fixtures, 'site'), '_site-test', {
  configPath: path.join(fixtures, 'eleventy.config.js'),
  quietMode: true,
});
const pages = Object.fromEntries(
  (await elev.toJSON()).map((page) => [page.url, page.content])
);

// The pages and slide ids that the fixture site must build.
// Snapshot names come from the build output, so a missing page or slide
// does not fail a snapshot (Vitest only writes a new one).
const expected = {
  '/deck/': ['default', 'code', 'diff', 'split', 'image', 'quote', 'error'],
  '/talk/': ['deck-default'],
  '/shared/': ['pen', 'demo', 'todo', 'source', 'caniuse', 'url'],
};

const slideItem = /<slide-item\b[\s\S]*?<\/slide-item>/g;

// Remove whitespace-only lines and trailing spaces,
// so snapshots show only markup changes.
const tidy = (html) => html
  .split('\n')
  .map((line) => line.trimEnd())
  .filter(Boolean)
  .join('\n');

const getSlides = (html) =>
  (html.match(slideItem) || []).map((slide, index) => ({
    // Read the id from the opening tag only. A slide with no id
    // is named by its position.
    id: slide.match(/^<slide-item\b[^>]*\sid="([^"]+)"/)?.[1]
      ?? `#${index + 1}`,
    html: tidy(slide),
  }));

it('builds each fixture page with the expected slides', () => {
  const built = Object.fromEntries(
    Object.entries(pages).map(([url, html]) => [
      url,
      getSlides(html).map((slide) => slide.id),
    ])
  );

  expect(built).toEqual(expected);
});

// #50: a layout must not change the slide data that it renders.
// The fixture prints the data before and after the slides render.
it('leaves the slide data unchanged after rendering', () => {
  const data = (name) => JSON.parse(pages['/shared/'].match(
    new RegExp(`<pre data-${name}>(.*?)</pre>`, 's')
  )[1]);

  expect(data('after')).toEqual(data('before'));
});

it('renders the deck around the slides', () => {
  const deck = pages['/deck/'].replace(slideItem, '<!-- slide -->');

  expect(tidy(deck)).toMatchSnapshot();
});

describe.each(Object.entries(pages))('build output %s', (url, html) => {
  it.each(getSlides(html).map((slide) => [slide.id, slide]))(
    'renders slide %s',
    (id, slide) => {
      expect(slide.html).toMatchSnapshot();
    }
  );
});
