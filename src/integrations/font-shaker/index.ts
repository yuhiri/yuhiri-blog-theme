import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import type { AstroIntegration } from "astro";
import { parse } from "postcss";
import { collectCharacters } from "./collector.ts";
import { subset, type FontSubset } from "./shaker.ts";
import { validateOutput } from "./validator.ts";

interface FontShakerOptions {
  /** 只在客户端或 MDX 表达式中出现的字符。 */
  extraCharacters?: string;
}

/** 复制 global.css 的字体声明，保留 local()、字重和显示策略，让 Vite 为每片生成独立 URL。 */
function expandFontFaces(css: string, file: string, fonts: FontSubset[]) {
  const sheet = parse(css);
  sheet.walkAtRules("font-face", (rule) => {
    const font = fonts.find(({ id }) => rule.toString().includes(id));
    if (!font) return;
    for (const shard of font.shards) {
      const face = rule.cloneBefore();
      const path = relative(dirname(file), shard.path);
      face.replaceValues(font.id, { props: ["src"] }, `${path}?no-inline`);
      face.append({ prop: "unicode-range", value: shard.range });
    }
    rule.remove();
  });
  return sheet.toString();
}

/** 开发时使用完整文楷。生产构建从本地内容裁剪，静态页和 SSR 共用客户端字体。 */
export default function fontShaker({
  extraCharacters = "",
}: FontShakerOptions = {}): AstroIntegration {
  let root: string;
  let cacheDir: string;
  const fonts: FontSubset[] = [];

  return {
    name: "yuhiri-font-shaker",
    hooks: {
      "astro:config:done"({ config }) {
        root = fileURLToPath(config.root);
        cacheDir = fileURLToPath(config.cacheDir);
      },
      async "astro:build:start"({ logger }) {
        fonts.length = 0;
        const characters = await collectCharacters(root, extraCharacters);
        // 顺序处理，避免同时在内存中展开两个完整字库。
        for (const style of ["Regular", "Medium"] as const) {
          const font = await subset(style, characters, cacheDir);
          fonts.push(font);
          const bytes = font.shards.reduce((total, shard) => total + shard.bytes.length, 0);
          const cached = font.shards.filter((shard) => shard.cached).length;
          logger.info(
            `${style}: ${font.retained.size} characters, ${font.shards.length} shards, ${(bytes / 1024).toFixed(1)} KiB (${cached} cached)`,
          );
        }
      },
      "astro:build:setup"({ updateConfig }) {
        const file = join(root, "src/assets/css/global.css");
        updateConfig({
          plugins: [
            {
              name: "yuhiri-font-shaker",
              enforce: "pre",
              transform(css, id) {
                if (id.split("?")[0] === file) return expandFontFaces(css, file, fonts);
              },
            },
          ],
        });
      },
      async "astro:build:done"({ dir, logger }) {
        const checked = await validateOutput(fileURLToPath(dir), fonts);
        logger.info(
          `Validated LXGW WenKai fonts and ${checked} prerendered page${checked === 1 ? "" : "s"}`,
        );
      },
    },
  };
}
