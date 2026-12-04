# Hexo Theme Liman

一个为 Hexo 打造的中文博客主题。采用纸感背景与简洁的双栏布局，适合阅读和写作；支持文章归档、分类、标签、站内搜索、目录、评论及数学公式等功能。

## 预览

![Liman 主题演示图](https://p.sda1.dev/36/468941523e94fb40ec3c24234b6a168b/%E5%B1%8F%E5%B9%95%E6%88%AA%E5%9B%BE%202026-12-05%20035523.png)

[演示站点](https://i7s6.cc.cd/)

## 安装

在 Hexo 博客根目录执行：

```bash
git clone https://github.com/oWuGI7s6/hexo-theme-liman.git themes/liman
```

然后在站点根目录的 `_config.yml` 中设置主题：

```yaml
theme: liman
```

生成并启动博客：

```bash
hexo clean && hexo generate
hexo server
```

## 配置

主题配置文件位于 `themes/liman/_config.yml`。可按需调整站点名称、背景、配色、字体和布局；主题配置与 Hexo 站点根目录的 `_config.yml` 相互独立。

### 导航菜单

`menu` 的键为导航栏显示文字，值为站点内路径：

```yaml
menu:
  首页: /
  归档: /archives/
  分类: /categories/
  标签: /tags/
```

请确保站点已启用相应页面生成器，并为分类、标签等页面创建 Hexo 页面。菜单项目可根据实际页面自行增删。

### 功能开关

主题配置中可按需启用或关闭以下功能：

- `search`：站内搜索，主题会生成搜索索引 `search.json`。
- `toc`：文章目录。
- `share`：文章分享链接。
- `home_poem`：首页每日诗句。
- `comments.twikoo.enable`：Twikoo 评论。
- `mathjax.enable`：MathJax 数学公式。
- `footer_runtime.enable`：页脚站点运行时间。
- `background.enable`：页面背景图及遮罩。

启用 Twikoo 时，请将 `comments.twikoo.envId` 设置为你自己的 Twikoo 环境 ID 或服务地址，并按需调整 CDN、地域和语言；不使用评论时可关闭该功能。若启用备案信息展示，请修改 `icp` 中的备案号及链接，或关闭 `icp.enable`。站点运行时间可在 `footer_runtime.start` 中设置。

主题还提供 `texts` 文案配置，可用于调整界面提示文字。各项配置均附有注释，完整选项请参阅主题的 [`_config.yml`](./_config.yml)。

## 支持的页面

主题包含首页、文章页、独立页面、归档页、分类页和标签页模板。归档、分类和标签页面需由 Hexo 相应生成器提供数据；若要在导航栏展示某个页面，请确认该页面已经创建并配置对应路径。

## 反馈

如遇到问题或有改进建议，欢迎在 [GitHub Issues](https://github.com/oWuGI7s6/hexo-theme-liman/issues) 中反馈。
