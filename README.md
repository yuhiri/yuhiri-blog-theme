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

## 独立页面

`pnpm new page "hello world"` 会用 `template/page.mdx` 生成 `content/pages/hello-world.mdx`。
把 `draft` 改为 `false` 后，构建会生成 `/hello-world/`。页面只支持一级路径，也可以继续使用已有的 `.md` 文件。

- `title` 用于浏览器标签页和分享信息。正文里的 `# hello world` 可以单独修改或删除。
- 独立页面默认启用 `prose: true`，加载正文排版、KaTeX 和提示块样式。设置 `prose: false` 会一起关闭这三份样式，仍可在 MDX 中导入组件。文章不受此开关影响。
- 页面无需注册。需要在导航栏显示时，再将链接加到 `yuhiri.config.ts` 的 `navigators`。

## RSS 与 Atom 订阅

页脚的 RSS 入口指向 `/rss/`。订阅页默认选中 RSS 2.0（`/rss.xml`），也可以切换到 Atom 1.0（`/atom.xml`）。阅读器可从页面的 `<head>` 发现两种格式。

| 参考项目                                       | 借鉴内容                                                                     |
| ---------------------------------------------- | ---------------------------------------------------------------------------- |
| [Shirone](https://github.com/LyraVoid/Shirone) | [RSS 订阅页](https://shirone.mysqil.com/rss/) 的订阅地址、复制按钮和文章卡片 |
| [Mizuki](https://github.com/LyraVoid/Mizuki)   | Astro 静态生成、最近 6 篇文章预览                                            |

### 页面与交互

```text
RSS 与 Atom 订阅
把下面的地址粘贴到阅读器，就能收到 Yuhiri 的文章更新。

订阅地址                    [RSS 2.0] [Atom 1.0]
https://yuhiri.me/rss.xml  [复制链接]  [查看 XML ↗]

如何订阅
跨平台与网页端                      桌面与移动端
Feedly、Inoreader 等                NetNewsWire、Reeder 等

最近更新
Markdown Example                      技术  2026-12-10
Markdown 语法和预览

Hello Astro World                     随笔  2026-12-09
这是一篇博客样板文章。
```

- 切换格式后，地址、复制按钮和「查看 XML」指向同一个订阅源。复制成功后，按钮短暂显示「已复制」。复制失败时提示手动复制。
- 每张卡片是一个指向原文的链接。左侧显示标题和单行摘要，右侧显示分类和发布日期。摘要或分类为空时省略对应内容。

### 静态生成

构建时由 `src/pages/rss.astro` 生成预览，`src/pages/rss.xml.ts` 和 `src/pages/atom.xml.ts` 分别生成两份 XML。

- 页面和订阅源共用 `src/utils/feed.ts`，只收录公开文章，按 `date` 倒序排列。
- 在 `yuhiri.config.ts` 中设置 `rss.previewLimit`，控制「最近更新」的预览篇数。请填正整数，默认显示 6 篇。两份 XML 始终收录全部公开文章。
- Atom 每篇文章的 `published` 和 `updated` 都取自该文章的 `date`。订阅源的 `updated` 取最新公开文章的发布时间，只有没有公开文章时才使用构建时间。
- 只有复制按钮需要 JavaScript。切换格式和查看 XML 不依赖脚本。
