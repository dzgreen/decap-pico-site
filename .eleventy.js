export default function (eleventyConfig) {
  eleventyConfig.addPassthroughCopy({
    "node_modules/@picocss/pico/css/pico.classless.min.css": "css/pico.min.css",
    "src/admin": "admin",
    "src/assets": "assets"
  });

  eleventyConfig.addFilter("readableDate", (value) => {
    return new Intl.DateTimeFormat("en", {
      year: "numeric",
      month: "long",
      day: "numeric"
    }).format(new Date(value));
  });

  eleventyConfig.addFilter("htmlDateString", (value) => {
    return new Date(value).toISOString().split("T")[0];
  });

  eleventyConfig.addFilter("truncate", (value, length = 160) => {
    const text = String(value || "");

    if (text.length <= length) {
      return text;
    }

    return `${text.slice(0, length).trim()}...`;
  });

  eleventyConfig.addCollection("posts", (collectionApi) => {
    return collectionApi.getFilteredByTag("post").sort((a, b) => {
      return b.date - a.date;
    });
  });

  return {
    dir: {
      input: "src",
      includes: "_includes",
      output: "_site"
    }
  };
}
