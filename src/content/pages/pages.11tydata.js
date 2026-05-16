export default {
  layout: "layouts/page.njk",
  tags: "page",
  permalink(data) {
    if (data.slug === "/") {
      return "/index.html";
    }

    return `/${data.slug || data.page.fileSlug}/index.html`;
  }
};
