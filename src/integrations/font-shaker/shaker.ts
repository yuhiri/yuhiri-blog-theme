import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { join } from "node:path";
import { create } from "fontkitten";
import subsetFont from "subset-font";

const resolve = createRequire(import.meta.url).resolve;

function readFont(bytes: Buffer) {
  const font = create(bytes);
  if (font.isCollection || font.type !== "WOFF2") throw new Error("文楷需要单个 WOFF2 字体");
  return font;
}

/** 每个字重独立裁剪。只保留原字体支持的码点，表情等其他字符继续由系统字体回退。 */
export async function subset(style: "Regular" | "Medium", points: number[], cacheDir: string) {
  const id = `@yuhiri/lxgw-wenkai-webfont/${style}.woff2`;
  const source = await readFile(resolve(id));
  const font = readFont(source);
  const original = new Set(font.characterSet);
  const selected = points.filter((point) => original.has(point));
  const text = selected.map((point) => String.fromCodePoint(point)).join("");

  // 内容相同才复用缓存。目录区分缓存版本，文件名用字体的 PostScript 名，内容哈希交给 Vite。
  const key = createHash("sha256").update(source).update(text).digest("hex");
  const dir = join(cacheDir, "font-shaker", key);
  const path = join(dir, `${font.postscriptName}.woff2`);
  const cached = existsSync(path);
  let bytes: Buffer;
  if (cached) {
    bytes = await readFile(path);
  } else {
    // 保留版权、许可说明和许可链接，不能只保留字形。
    bytes = await subsetFont(source, text, { targetFormat: "woff2", preserveNameIds: [0, 13, 14] });
  }

  const result = readFont(bytes);
  // cmap 可能含指向 .notdef 的结束标记，不能把它当作可显示的字符。
  const retained = new Set(
    result.characterSet.filter((point) => result.hasGlyphForCodePoint(point)),
  );
  if (
    result.postscriptName !== font.postscriptName ||
    retained.size !== selected.length ||
    selected.some((point) => !retained.has(point))
  ) {
    throw new Error(`${font.postscriptName} 子集与原字体或站点字符集不匹配：${path}`);
  }
  if (!cached) {
    await mkdir(dir, { recursive: true });
    await writeFile(path, bytes);
  }
  return { id, path, cached, bytes, family: font.familyName, original, retained };
}

export type FontSubset = Awaited<ReturnType<typeof subset>>;
