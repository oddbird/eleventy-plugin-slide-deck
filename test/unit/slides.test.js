import { describe, expect, it } from 'vitest';
import {
  buildSlides,
  getSlideResources,
  slideStyles,
} from '../../utils/slides.js';

const buildOne = (slide, options = {}) =>
  buildSlides({ slides: [slide], ...options })[0];

describe('buildSlides layout', () => {
  // Each slide also has a property from a later rule,
  // so each row also tests the order of the rules.
  it.each([
    ['todo', { todo: 'Write this', venue: 'Conf' }],
    ['event', { venue: 'Conf', demo: '/demo/' }],
    ['demo', { demo: '/demo/', caniuse: 'css-grid' }],
    ['support', { support: 'grid', embed: '<iframe>' }],
    ['embed', { embed: '<iframe>', quote: 'Hi' }],
    ['quote', { quote: 'Hi', pen: 'https://codepen.io/a/pen/b' }],
    ['pen', { pen: 'https://codepen.io/a/pen/b', css: 'a {}' }],
    ['code', { 'diff-js': '+ x', img: 'a.jpg' }],
    ['code', { diff: '+ x', img: 'a.jpg' }],
    ['split', { img: 'a.jpg', md: 'Text' }],
    ['image', { img: 'a.jpg', url: 'https://example.com' }],
    ['default', { title: 'Title', url: 'https://example.com' }],
    ['url', { url: 'https://example.com', name: 'Example' }],
    ['source', { name: 'Mia' }],
  ])('picks %s for %o', (layout, slide) => {
    expect(buildOne(slide).layout).toBe(layout);
  });

  it('leaves the layout undefined when no rule matches', () => {
    expect(buildOne({ caption: 'Only a caption' }).layout).toBeUndefined();
  });

  it('keeps a layout that the slide sets', () => {
    expect(buildOne({ layout: 'blank', title: 'Title' }).layout).toBe('blank');
  });

  it('runs buildFn before it picks the layout', () => {
    const buildFn = (slide) => ({ ...slide, quote: slide.text });

    expect(buildOne({ text: 'Hi' }, { buildFn }).layout).toBe('quote');
  });
});

describe('buildSlides known slides', () => {
  const knownSlides = {
    base: { title: 'Base', md: 'Base text', color: 'red' },
    child: { known: 'base', title: 'Child' },
  };

  it('merges a known slide under the local values', () => {
    const slide = buildOne(
      { known: 'base', title: 'Local' },
      { knownSlides }
    );

    expect(slide).toMatchObject({ title: 'Local', md: 'Base text' });
  });

  it('resolves a chain of known slides', () => {
    const slide = buildOne({ known: 'child' }, { knownSlides });

    expect(slide).toMatchObject({ title: 'Child', color: 'red' });
  });
});

describe('buildSlides series', () => {
  const knownSeries = {
    intro: [{ title: 'One' }, { title: 'Two' }],
  };

  it('expands a series by name in place', () => {
    const deck = buildSlides({
      slides: [{ title: 'Start' }, { series: 'intro' }, { title: 'End' }],
      knownSeries,
    });

    expect(deck.map((slide) => slide.title))
      .toEqual(['Start', 'One', 'Two', 'End']);
  });

  it('expands an inline series in place', () => {
    const deck = buildSlides({
      slides: [{ series: [{ title: 'A' }, { title: 'B' }] }],
    });

    expect(deck.map((slide) => slide.title)).toEqual(['A', 'B']);
  });

  it('resolves known slides inside a series', () => {
    const [slide] = buildSlides({
      slides: [{ series: 'intro' }],
      knownSeries: { intro: [{ known: 'base' }] },
      knownSlides: { base: { title: 'Base' } },
    });

    expect(slide.title).toBe('Base');
  });
});

describe('buildSlides citation', () => {
  it.each([
    [{ name: 'Mia' }, 'Mia'],
    [{ name: 'Mia', source: 'Book' }, 'Mia, _Book_'],
    [{ url: 'https://example.com/a' }, '[example.com](https://example.com/a)'],
    [{ name: 'Mia', url: 'https://x.com' }, '[Mia](https://x.com)'],
    [
      { name: 'Mia', source: 'Book', url: 'https://x.com' },
      'Mia, [Book](https://x.com)',
    ],
  ])('builds cite from %o', (slide, cite) => {
    expect(buildOne(slide).cite).toBe(cite);
  });

  it('keeps a cite that the slide sets', () => {
    expect(buildOne({ name: 'Mia', cite: 'Custom' }).cite).toBe('Custom');
  });
});

describe('buildSlides input', () => {
  it('does not change the slide data', () => {
    const slides = [{ title: 'Page slide' }, { series: 'intro' }];
    const knownSeries = { intro: [{ name: 'Mia' }] };
    const before = structuredClone({ slides, knownSeries });
    const buildFn = (slide) => {
      slide.extra = true;
      return slide;
    };

    buildSlides({ slides, knownSeries, buildFn });
    expect({ slides, knownSeries }).toEqual(before);
  });
});

describe('getSlideResources', () => {
  it('collects each citation link one time', () => {
    const deck = [
      { cite: '[A](https://a.com)' },
      { cite: 'Mia, [A](https://a.com)' },
      { cite: '[B](https://b.com)' },
      { cite: 'No link' },
    ];

    expect(getSlideResources(deck).cite)
      .toEqual(['[A](https://a.com)', '[B](https://b.com)']);
  });

  it('collects each pen link one time, with its title', () => {
    const pen = 'https://codepen.io/a/pen/b';
    const deck = [
      { pen, title: 'Demo' },
      { pen },
      { pen: 'https://codepen.io/a/pen/c' },
    ];

    expect(getSlideResources(deck).pens).toEqual([
      `[Demo](${pen})`,
      '[CodePen](https://codepen.io/a/pen/c)',
    ]);
  });
});

describe('slideStyles', () => {
  it('writes custom properties for the allowed slide properties', () => {
    const style = slideStyles({
      background: 'navy',
      mode: 'dark',
      'place-content': 'center',
      title: 'Not a style',
    });

    expect(style).toBe(
      '--slide-background: navy;--slide-mode: dark;--slide-place-content: center;'
    );
  });

  it('adds properties from the allow list', () => {
    const style = slideStyles({ fit: 'cover', title: 'No' }, ['fit']);

    expect(style).toBe('--slide-fit: cover;');
  });
});
