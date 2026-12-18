---js
{
  layout: 'slides',
  pagination: {
    data: 'collections.slideDeck',
    size: 1,
    alias: 'srcDoc',
  },
  permalink: (data) => `${data.srcDoc.url}/duplicate/index.html`,
  eleventyExcludeFromCollections: true,
}
---
