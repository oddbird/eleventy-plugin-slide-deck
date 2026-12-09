import { describe, expect, it } from 'vitest';
import { slideImg } from '../../utils/img.js';

describe('slideImg', () => {
  it('returns a full URL unchanged', () => {
    const src = 'https://example.com/photo.jpg';

    expect(slideImg(src, '/img/')).toBe(src);
  });

  it('prefixes a file name with the image folder', () => {
    expect(slideImg('photo.jpg', '/img/')).toBe('/img/photo.jpg');
  });

  it('returns a seeded placeholder for a name with no extension', () => {
    expect(slideImg('yoda', '/img/')).toBe(
      'https://picsum.photos/seed/yoda/800/450?blur'
    );
  });
});
