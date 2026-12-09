import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { slideDataParser } from '../../utils/slides.js';

const fixture = (name) =>
  path.join(import.meta.dirname, '../fixtures/parser', name);

describe('slideDataParser', () => {
  it('reads each @slide comment, with the markdown after it as note', () => {
    const { slides } = slideDataParser(fixture('notes.slides'));

    expect(slides.map(({ title, note }) => ({ title, note }))).toEqual([
      { title: 'First', note: 'Notes for the _first_ slide.' },
      { title: 'Second', note: 'Notes for the second slide.' },
    ]);
  });

  it('ends the note at an @ignore comment', () => {
    const { slides } = slideDataParser(fixture('notes.slides'));

    expect(slides[0].note).not.toContain('not in the notes');
  });

  it('unescapes every closing comment in html and code', () => {
    const [, slide] = slideDataParser(fixture('notes.slides')).slides;

    expect(slide.html).toBe('<!-- one -->\n<p>Text</p>\n<!-- two -->\n');
    expect(slide.code).toBe('<!-- three -->\n');
  });

  it('reads slides from a .deck file and skips the front matter', () => {
    const { slides } = slideDataParser(fixture('page.deck'));

    expect(slides).toEqual([{ title: 'Deck slide', note: 'Deck notes.' }]);
  });
});
