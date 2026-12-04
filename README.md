# Paper — a book-inspired Hexo theme

Paper is a responsive, independently implemented Hexo theme inspired by the clean, retro-oriented presentation of Minos. It keeps Hexo's standard posts, pages, archives, categories, tags, and pagination, with a warm paper palette, subtle page-edge detail, and responsive navigation.

## Use

The site config selects this theme with `theme: paper`. Run `npm run build` to generate the site.

Theme settings live in `themes/paper/_config.yml`:

- `background`: turn the background image on or off, replace its URL, and set the overlay color and opacity for legibility.
- `colors`: customize the paper, canvas, text, muted text, borders, accent, selection, and shadow colors.
- `typography`: set body/interface/code font stacks and base font size.
- `layout`: control maximum width, sidebar width, column gap, card radius, and listing spacing.
- `brand`, `menu`, `date_format`, and `list_date_format`: customize the title shown in the navigation badge, menu, and date labels.
- `search`: enables whole-site search over titles, content, categories, and tags. The theme generates `search.json`; `search_results_limit` controls the number of results shown.
- `home_poem`: fetches and types the configured plain-text quote below the homepage title; the request runs on each page load.
- The author card shows the published article count and a total word count (CJK characters plus Latin/numeric words).
- `share`: shows Facebook and Twitter share links on posts.
- `toc`: shows a collapsible table of contents when a post has headings.
- Category and tag index pages list available terms with post counts; each term archive links back to its index.
- `comments.twikoo`: set `enable: true` and provide your Twikoo `envId` to activate comments. Set `region` for a regional Tencent Cloud deployment. `path` is optional and defaults to the current post path.
- `mathjax`: optionally loads MathJax for mathematical notation.
- `description`, `footer`, and `texts`: customize the sidebar, footer, search feedback, and interface labels.
- `footer_runtime`: optionally show the site uptime; set `start` to an ISO 8601 date with timezone.
- `icp`: show the configured ICP record number and verification link in the footer.

Code highlighting uses Hexo's configured highlighter. The theme styles Hexo's standard `highlight.js` classes (including its legacy `.keyword`, `.type`, and `.function` classes) and Prism tokens, displays the detected language above each code block, and adds one icon-only copy button per block where the browser clipboard API is available. Line numbers are controlled by the active engine's `highlight.line_number` or `prismjs.line_number` setting in the site-level `_config.yml`.
