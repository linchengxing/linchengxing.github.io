module.exports = {
  content: ["_site/**/*.html", "_site/**/*.js"],
  css: ["_site/assets/css/*.css"],
  // Keep keyboard and pointer states inside :is() after the production build.
  safelist: { greedy: [/^:(hover|focus-visible)$/] },
  output: "_site/assets/css/",
  skippedContentGlobs: ["_site/assets/**/*.html"],
};
