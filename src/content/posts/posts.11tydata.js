export default {
  layout: "layouts/post.njk",
  tags: "post",
  permalink(data) {
    return `/posts/${data.slug || data.page.fileSlug}/index.html`;
  }
};
