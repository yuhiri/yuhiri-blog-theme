import { createHash, type Hash } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { join } from "node:path";
import { create } from "fontkitten";
import subsetFont from "subset-font";
import { groupCharacters, type SiteCharacters } from "./collector.ts";

const resolve = createRequire(import.meta.url).resolve;

function readFont(bytes: Buffer) {
  const font = create(bytes);
  if (font.isCollection || font.type !== "WOFF2") throw new Error("文楷需要单个 WOFF2 字体");
  return font;
}

/** 只合并相邻码点，区间中的空洞可能属于同一字重的其他分片。 */
function unicodeRange(points: number[]) {
  const ranges: string[] = [];
  for (let index = 0; index < points.length; index++) {
    const first = points[index];
    while (points[index + 1] === points[index] + 1) index++;
    const last = points[index];
    ranges.push(`U+${first.toString(16)}${first === last ? "" : `-${last.toString(16)}`}`);
  }
  return ranges.join(",").toUpperCase();
}

/** 每片独立缓存，复用原字体的哈希状态，不为每个分片重复读取或计算完整字库。 */
async function buildShard(
  source: Buffer,
  sourceHash: Hash,
  postscriptName: string,
  name: string,
  selected: number[],
  cacheDir: string,
) {
  const text = String.fromCodePoint(...selected);
  const key = sourceHash.copy().update(text).digest("hex");
  const dir = join(cacheDir, "font-shaker", key);
  const path = join(dir, `${postscriptName}-${name}.woff2`);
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
    result.postscriptName !== postscriptName ||
    retained.size !== selected.length ||
    selected.some((point) => !retained.has(point))
  ) {
    throw new Error(`${postscriptName} 子集与原字体或站点字符集不匹配：${path}`);
  }
  if (!cached) {
    await mkdir(dir, { recursive: true });
    await writeFile(path, bytes);
  }
  return { path, cached, bytes, range: unicodeRange(selected) };
}

/** 两个字重使用相同的分组。跳过原字库不支持的字符和空片，让系统字体回退。 */
export async function subset(
  style: "Regular" | "Medium",
  characters: SiteCharacters,
  cacheDir: string,
) {
  const id = `@yuhiri/lxgw-wenkai-webfont/${style}.woff2`;
  const source = await readFile(resolve(id));
  const sourceHash = createHash("sha256").update(source);
  const font = readFont(source);
  const original = new Set(font.characterSet.filter((point) => font.hasGlyphForCodePoint(point)));
  const retained = new Set<number>();
  const shards = [];
  for (const [name, points] of groupCharacters(characters, original)) {
    const shard = await buildShard(source, sourceHash, font.postscriptName, name, points, cacheDir);
    shards.push(shard);
    for (const point of points) retained.add(point);
  }
  return { id, family: font.familyName, original, retained, shards };
}

export type FontSubset = Awaited<ReturnType<typeof subset>>;
