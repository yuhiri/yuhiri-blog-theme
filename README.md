# Astro Starter Kit: Minimal

```sh
pnpm create astro@latest -- --template minimal
```

> 🧑‍🚀 **Seasoned astronaut?** Delete this file. Have fun!

## 🚀 Project Structure

Inside of your Astro project, you'll see the following folders and files:

```text
/
├── public/
├── src/
│   └── pages/
│       └── index.astro
└── package.json
```

Astro looks for `.astro` or `.md` files in the `src/pages/` directory. Each page is exposed as a route based on its file name.

There's nothing special about `src/components/`, but that's where we like to put any Astro/React/Vue/Svelte/Preact components.

Any static assets, like images, can be placed in the `public/` directory.

## 🧞 Commands

All commands are run from the root of the project, from a terminal:

| Command                | Action                                           |
| :--------------------- | :----------------------------------------------- |
| `pnpm install`         | Installs dependencies                            |
| `pnpm dev`             | Starts local dev server at `localhost:4321`      |
| `pnpm build`           | Build your production site to `./dist/`          |
| `pnpm preview`         | Preview your build locally, before deploying     |
| `pnpm astro ...`       | Run CLI commands like `astro add`, `astro check` |
| `pnpm astro -- --help` | Get help using the Astro CLI                     |

## 👀 Want to learn more?

Feel free to check [our documentation](https://docs.astro.build) or jump into our [Discord server](https://astro.build/chat).

外链

cover: https://example.com/images/cover.webp

public/images/cover.webp

cover: /images/cover.webp

与当前文章相邻的本地图片

cover: ./cover.webp

```JSON
"vscode-office.pasterImgPath": "./images/${now}.${ext}",
```

[expressive-code.com](https://expressive-code.com/)

---

## RSS 订阅页（设计草稿）

页脚的 RSS 入口指向 `/rss/`。阅读器自动发现、复制链接和查看原始 XML 都指向 `/rss.xml`。

| 参考项目                                                | 借鉴内容                           |
| ------------------------------------------------------- | ---------------------------------- |
| [Shirone](https://github.com/LyraVoid/Shirone)          | 订阅地址、复制按钮、订阅页卡片布局 |
| [RSS.Beauty](https://github.com/miantiao-me/RSS.Beauty) | 文章摘要折叠与展开                 |
| [Mizuki](https://github.com/LyraVoid/Mizuki)            | Astro 静态生成、最近 6 篇文章预览  |

### 页面与交互

```text
RSS 订阅
把下面的地址粘贴到阅读器，就能收到 Yuhiri 的文章更新。

https://yuhiri.me/rss.xml  [复制链接]  [查看 XML ↗]

最近更新
▸ 2026-12-10  Markdown Example
▾ 2026-12-09  Hello Astro World
              文章摘要……
              阅读原文 ↗
```

- 复制成功后，按钮短暂显示「已复制」。复制失败时提示手动复制，地址始终可选中。
- 用 `<details>` 和 `<summary>` 展开摘要。没有摘要时，标题直接链接到原文。

### 静态生成

构建时由 `src/pages/rss.astro` 生成预览，保留现有的 `src/pages/rss.xml.ts`。

- 页面和订阅源都用 `getAllPosts()` 读取非草稿文章，按发布日期倒序排列。
- 在 `yuhiri.config.ts` 中设置 `rss.previewLimit`，控制 `/rss/` 的「最近更新」最多显示几篇文章。请填正整数，默认显示 6 篇。`/rss.xml` 仍收录全部公开文章。
- 用 `new URL(getRssUrl(), Astro.site ?? Astro.url).href` 生成完整订阅地址，用 `getPostUrl(params.post)` 生成原文链接。
- 只有复制按钮需要 JavaScript。浏览器无需请求或解析 XML。
