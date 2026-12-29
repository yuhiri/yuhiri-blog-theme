import { statSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import type { AstroIntegration } from "astro";
import { collectCharacters } from "./collector.ts";
import { shake, type Coverage } from "./shaker.ts";
import { validateOutput } from "./validator.ts";

interface FontShakerOptions {
  /** 只在客户端或 MDX 表达式中出现的字符。 */
  extraCharacters?: string;
}

/** 统计 npm 源分片的体积。Vite 可能内联小文件，因此结果不等于产物目录的文件大小。 */
function sizeSummary(dir: string, files: Set<string>, kept: Set<string>) {
  let total = 0;
  let retained = 0;
  for (const file of files) {
    const info = statSync(join(dir, file), { throwIfNoEntry: false });
    // 缺少文件时不报告不完整的总数，交给 Vite 检查实际引用的资源。
    if (!info) return "";
    total += info.size;
    if (kept.has(file)) retained += info.size;
  }
  const mib = (bytes: number) => (bytes / 1024 ** 2).toFixed(2);
  return `，${mib(total)} → ${mib(retained)} MiB`;
}

/**
 * 仅在生产构建时筛选文楷分片，开发时仍使用完整字体。
 * 在 HTML 压缩插件之后注册，让构建结束时的校验读取最终页面。
 */
export default function fontShaker({
  extraCharacters = "",
}: FontShakerOptions = {}): AstroIntegration {
  let root: string;
  // sheets 交给 Vite 加载，original 则保留筛选前的覆盖范围，供构建结束时比对。
  const sheets = new Map<string, { css: string; loaded: boolean }>();
  const original: Coverage = new Map();

  return {
    name: "yuhiri-font-shaker",
    hooks: {
      "astro:config:done"({ config }) {
        root = fileURLToPath(config.root);
      },
      async "astro:build:start"({ logger }) {
        // 同一实例再次构建时，文章和字体包都可能已经变化。
        sheets.clear();
        original.clear();
        const points = await collectCharacters(root, extraCharacters);
        const resolve = createRequire(join(root, "package.json")).resolve;
        logger.info(`收集到 ${points.length} 个字符`);
        // 两种字重的分片编号并不一一对应，必须分别匹配各自的 unicode-range。
        for (const weight of ["regular", "medium"]) {
          const id = resolve(`@callmebill/lxgw-wenkai-web/lxgwwenkai-${weight}/result.css`);
          const css = await readFile(id, "utf8");
          let result;
          try {
            result = shake(css, points);
          } catch (error) {
            // 不把该模块放入 sheets，Vite 就会按原路径读取完整 CSS。
            logger.warn(`${weight} 样式解析失败，保留全部分片：${error}`);
            continue;
          }
          const { files, kept } = result;
          if (!files.size || !result.original.size) {
            logger.warn(`${weight} 未识别到文楷分片，保留原样式`);
            continue;
          }
          sheets.set(id, { css: result.css, loaded: false });
          for (const [family, ranges] of result.original) original.set(family, ranges);
          const size = sizeSummary(dirname(id), files, kept);
          logger.info(`${weight}：${files.size} → ${kept.size} 个分片${size}`);
        }
      },
      "astro:build:setup"({ updateConfig }) {
        updateConfig({
          plugins: [
            {
              name: "yuhiri-font-shaker",
              apply: "build",
              // 在 Vite 收集字体资源前替换 CSS 内容，保留模块路径以便解析相对 URL。
              enforce: "pre",
              load(id) {
                // 忽略 Vite 附加的查询参数，仅匹配本次构建解析出的两份样式表。
                const sheet = sheets.get(id.split("?")[0]);
                if (!sheet) return;
                sheet.loaded = true;
                return sheet.css;
              },
            },
          ],
        });
      },
      async "astro:build:done"({ dir, logger }) {
        for (const [id, sheet] of sheets) {
          if (!sheet.loaded) logger.warn(`Vite 未加载文楷样式：${id}`);
        }
        if (!original.size) return;
        const checked = await validateOutput(fileURLToPath(dir), original);
        if (checked) logger.info(`已校验 ${checked} 个使用文楷的页面`);
        else logger.warn("构建产物中没有找到使用文楷的页面，未能校验字体覆盖。");
      },
    },
  };
}
