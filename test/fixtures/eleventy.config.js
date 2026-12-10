import pluginWebc from '@11ty/eleventy-plugin-webc';
import pluginSlideDeck from '../../index.js';

// Minimal configuration for the build snapshot tests.
// Leaves out the image transform plugin and the demo extras.
export default async function(eleventyConfig) {
  eleventyConfig.addPlugin(pluginSlideDeck);

  eleventyConfig.addPlugin(pluginWebc, {
    components: ['components/**/*.webc'],
  });
}
