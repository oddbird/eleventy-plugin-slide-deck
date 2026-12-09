import { Eleventy } from '@11ty/eleventy';
import { describe, expect, it } from 'vitest';

const fixtures = 'test/fixtures';

// Build the fixture site once, in memory. `toJSON()` writes no files.
const elev = new Eleventy(`${fixtures}/site`, '_site-test', {
  configPath: `${fixtures}/eleventy.config.js`,
  quietMode: true,
});
const pages = await elev.toJSON();

// Remove whitespace-only lines and trailing spaces,
// so snapshots show only markup changes.
const tidy = (html) => html
  .split('\n')
  .map((line) => line.trimEnd())
  .filter(Boolean)
  .join('\n');

const getSlides = (html) =>
  (html.match(/<slide-item[\s\S]*?<\/slide-item>/g) || [])
    .map((slide, index) => ({
      // The error slide renders no id, so fall back to the position.
      id: slide.match(/\sid="([^"]+)"/)?.[1] ?? `#${index + 1}`,
      html: tidy(slide),
    }));

describe.each(pages.map((page) => [page.url, page]))(
  'build output %s',
  (url, page) => {
    const slides = getSlides(page.content);

    it('renders at least one slide', () => {
      expect(slides.length).toBeGreaterThan(0);
    });

    it.each(slides.map((slide) => [slide.id, slide]))(
      'renders slide %s',
      (id, slide) => {
        expect(slide.html).toMatchSnapshot();
      }
    );
  }
);
