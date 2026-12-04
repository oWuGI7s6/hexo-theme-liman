'use strict';

const stripHTML = require('hexo-util').stripHTML;

hexo.extend.generator.register('paper-search-index', function (locals) {
  if (!hexo.theme.config.search) return [];

  const posts = locals.posts.sort('-date').toArray().map(function (post) {
    const categoryNames = post.categories ? post.categories.toArray().map(function (category) {
      return category.name;
    }) : [];
    const tagNames = post.tags ? post.tags.toArray().map(function (tag) {
      return tag.name;
    }) : [];

    return {
      title: post.title,
      url: hexo.config.root + post.path,
      date: post.date,
      categories: categoryNames,
      tags: tagNames,
      content: stripHTML(post.content || post.excerpt || '')
    };
  });

  return {
    path: 'search.json',
    data: JSON.stringify(posts).replace(/</g, '\\u003c')
  };
});
