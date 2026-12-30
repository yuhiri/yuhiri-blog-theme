import { fileURLToPath } from "node:url";
import type { AstroIntegration } from "astro";
import { collectCharacters } from "./collector.ts";
import { subset, type FontSubset } from "./shaker.ts";
import { validateOutput } from "./validator.ts";

interface FontShakerOptions {
  /** 只在客户端或 MDX 表达式中出现的字符。 */
  extraCharacters?: string;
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
        const points = await collectCharacters(root, extraCharacters);
        // 顺序处理，避免同时在内存中展开两个完整字库。
        for (const style of ["Regular", "Medium"] as const) {
          const font = await subset(style, points, cacheDir);
          fonts.push(font);
          const size = (font.bytes.length / 1024).toFixed(1);
          logger.info(
            `${style}: ${font.retained.size} characters, ${size} KiB${font.cached ? " (cached)" : ""}`,
          );
        }
      },
      "astro:build:setup"({ updateConfig }) {
        // 在 Vite 解析 global.css 的 url() 前替换源文件，保留正常的哈希和资源路径处理。
        const alias = fonts.map(({ id, path }) => ({ find: id, replacement: path }));
        updateConfig({ resolve: { alias } });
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
