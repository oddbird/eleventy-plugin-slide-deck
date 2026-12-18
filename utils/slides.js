import doxray from "doxray";
import path from 'node:path';

const slideFormat = {
  opening: /<!--\s*@slide[^\n]*\n/m,
  closing: /-->/,
  comment: /<!--\s*@slide(?:[^-]|[\r\n]|-[^-]|--[^>])*-->/gm,
  ignore: /<!--\s*@ignore[\s\S]*/gm
};

const doxOptions = {
  processors: [],
  regex: {
    slides: slideFormat,
    deck: slideFormat,
  }
};

const unescapeHtmlComments = (content) => content.replaceAll('--\\\>', '-->');

export const slideDataParser = (filePath) => {
  const data = doxray(filePath, doxOptions);
  const format = path.extname(filePath).slice(1);

  data.patterns.map((slide) => {
    slide.note = slide[format];
    delete slide[format];
    delete slide.filename;

    ['html', 'code'].forEach((lang) => {
      if (slide[lang]) slide[lang] = unescapeHtmlComments(slide[lang]);
    });

    return slide;
  });

  return {slides: data.patterns};
};

const getItem = (source, key) => {
  if (!source) return;

  const keyPath = key.split('.');

  return keyPath.reduce(
    (result, path) => result ? result[path] : null,
    source
  );
}

const mergeFromSource = (source, item, key) => {
  let result = getItem(source, item[key]);

  if (result && result[key]) {
    result = mergeFromSource(source, result, key);
  }

  return {...result, ...item};
}

const slideType = (slide) => {
  if (slide.todo || slide._img) return 'todo';
  if (slide.venue) return 'event';
  if (slide.demo) return 'demo';
  if (slide.caniuse || slide.support) return 'support';
  if (slide.embed || slide.video) return 'embed';
  if (slide.quote) return 'quote';
  if (slide.pen) return 'pen';
  if (
    slide.code || slide.diff
    || slide.html || slide.css || slide.js || slide.scss
    || slide['diff-html'] || slide['diff-css']
    || slide['diff-js'] || slide['diff-scss']
  ) return 'code';

  const hasTitle = Boolean(slide.title || slide.pre || slide.sub);
  const hasMarkup = Boolean(slide.md || slide.webc);

  if (slide.img) {
    if (hasTitle || hasMarkup) return 'split';
    return 'image'
  }

  if (hasTitle || hasMarkup) return 'default';

  if (slide.url) return 'url';
  if (slide.name || slide.source || slide.avatar) return 'source';

  // error-slide
  return;
}

const slideCitation = (slide) => {
  if (slide.cite) return slide.cite;

  const hasSource = slide.source || slide.name || slide.url;
  if (!hasSource) return;

  const nameAndSource = slide.source && slide.name;
  const linkText = slide.source || slide.name || (new URL(slide.url)).hostname;

  if (!slide.url) return nameAndSource
    ? `${slide.name}, _${slide.source}_`
    : linkText;

  const link = `[${linkText}](${slide.url})`;

  return nameAndSource
    ? `${slide.name}, ${link}`
    : link;
}

export const buildSlides = ({slides, knownSlides, knownSeries, buildFn}) =>
  slides.reduce((all, item) => {
    const expanded = typeof item.series === 'string'
      ? getItem(knownSeries, item.series)
      : item.series || [item];

    const merged = expanded.map((item) => {
      // Work on a copy: page slides and known series are shared data.
      let slide = (item.known)
        ? mergeFromSource(knownSlides, item, 'known')
        : { ...item };

      if (typeof buildFn === 'function') slide = buildFn(slide);
      if (!slide.layout) slide.layout = slideType(slide);
      if (!slide.cite) slide.cite = slideCitation(slide);
      return slide;
    });

    all.push(...merged);
    return all;
  }, []);

export const getSlideResources = (deck) => {
  const seen = [];
  const mdUrl = /(?<=\]\()(https?:\/\/[^\s]+)(?=\))/g;

  return deck.reduce((all, slide) => {
    if (slide.cite?.includes('://')) {
      let citeLink = slide.cite.match(mdUrl)[0].trim();

      if (!seen.includes(citeLink)) {
        seen.push(citeLink);
        all.cite.push(slide.cite);
      }
    }

    if (slide.pen?.includes('://') && !seen.includes(slide.pen)) {
      seen.push(slide.pen);
      all.pens.push(`[${slide.title || 'CodePen'}](${slide.pen})`);
    }

    return all;
  }, { pens: [], cite: [] });
}

export const slideStyles = (slide, allow = []) => {
  const props = [
    'background', 'color', 'mode',
    'place-content', 'place-items', 'padding',
    'overflow',
    ...allow
  ];
  const style = [];

  props.forEach((prop) => {
    if (slide[prop]) {
      style.push(`--slide-${prop}: ${slide[prop]};`);
    }
  });

  return style.join('');
}
