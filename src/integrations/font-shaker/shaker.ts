import { parse } from "postcss";

type Range = [start: number, end: number];
/** 按字体族索引 CSS 声明的码点闭区间。每组区间按起点升序排列，互不重叠。 */
export type Coverage = Map<string, Range[]>;

/**
 * 解析 unicode-range，例如 U+41、U+4E00-9FFF 和 U+266?。
 * 任一片段无效就返回 undefined，让筛选器保留整条 @font-face 规则。
 */
function parseRanges(value: string): Range[] | undefined {
  const ranges: Range[] = [];
  for (const part of value.split(",")) {
    const match = /^u\+([\da-f]{1,6})(?:-([\da-f]{1,6}))?$|^u\+([\da-f]*\?+)$/i.exec(part.trim());
    if (!match) return;
    const [, first, last, wildcard] = match;
    // Unicode 码点最多占六位十六进制数。Lightning CSS 可将 U+2660-266F 写成 U+266?。
    if (wildcard?.length > 6) return;
    const start = Number.parseInt(first ?? wildcard.replaceAll("?", "0"), 16);
    const end = Number.parseInt(last ?? first ?? wildcard.replaceAll("?", "f"), 16);
    if (start > end || end > 0x10ffff) return;
    ranges.push([start, end]);
  }
  return ranges;
}

/**
 * 在有序数组中查找第一个不满足 before 的位置，全部满足时返回数组长度。
 * 调用方须保证满足 before 的元素都排在不满足的元素之前。
 */
function lowerBound<Value>(values: Value[], before: (value: Value) => boolean) {
  let low = 0;
  let high = values.length;
  while (low < high) {
    const middle = Math.floor((low + high) / 2);
    if (before(values[middle])) low = middle + 1;
    else high = middle;
  }
  return low;
}

/** 分片可能重叠。仅在校验索引中合并区间，不能合并或改变 CSS 中的规则顺序。 */
function mergeRanges(ranges: Range[]) {
  const merged: Range[] = [];
  for (const [start, end] of ranges.sort((left, right) => left[0] - right[0])) {
    const previous = merged.at(-1);
    if (previous && start <= previous[1] + 1) previous[1] = Math.max(previous[1], end);
    else merged.push([start, end]);
  }
  return merged;
}

/** 只需检查第一个不小于起点的码点，无须把整个区间展开成字符。 */
function intersects(points: number[], [start, end]: Range) {
  const index = lowerBound(points, (point) => point < start);
  return index < points.length && points[index] <= end;
}

/** 判断校验索引是否覆盖该码点。区间合并后终点也按升序排列，可按终点二分查找。 */
export function covers(ranges: Range[], point: number) {
  const index = lowerBound(ranges, ([, end]) => end < point);
  return index < ranges.length && ranges[index][0] <= point;
}

/** 不传码点时只读构建产物。传入升序码点时，在 Vite 解析相对 URL 前剔除未命中的分片。 */
function processFonts(css: string, points?: number[]) {
  const root = parse(css);
  const original: Coverage = new Map();
  const files = new Set<string>();
  const kept = new Set<string>();
  root.walkAtRules(/^font-face$/i, (rule) => {
    let family = "";
    let file: string | undefined;
    const descriptors: string[] = [];
    for (const node of rule.nodes ?? []) {
      if (node.type !== "decl") continue;
      const prop = node.prop.toLowerCase();
      if (prop === "font-family") family = node.value.replace(/^["']|["']$/g, "");
      if (prop === "unicode-range") descriptors.push(node.value);
      // 只识别 npm 包中形如 ./206.woff2 的分片，不按任意 URL 读取本地文件。
      if (prop === "src") file = /url\(["']?\.\/(\d+\.woff2)["']?\)/i.exec(node.value)?.[1];
    }
    if (file) files.add(file);
    // 缺少或重复声明 unicode-range 时，无法确定分片范围，保留原规则。
    const ranges = descriptors.length === 1 ? parseRanges(descriptors[0]) : undefined;
    if (family && ranges) {
      // 先记录原始范围再删除规则，否则校验时无法区分误删的字和字体本就不支持的字。
      if (!original.has(family)) original.set(family, []);
      original.get(family)!.push(...ranges);
      if (points && file && !ranges.some((range) => intersects(points, range))) {
        rule.remove();
        return;
      }
    }
    if (file) kept.add(file);
  });
  for (const [family, ranges] of original) original.set(family, mergeRanges(ranges));
  return { css: points ? root.toString() : css, original, files, kept };
}

/** 按升序码点筛选一份源 CSS，返回筛选结果、原始覆盖范围和筛选前后的文件名集合。 */
export function shake(css: string, points: number[]) {
  return processFonts(css, points);
}

/** 从产物 CSS 读取覆盖范围，不依赖 Vite 生成的文件名或内联字体 URL。 */
export function coverage(css: string) {
  return processFonts(css).original;
}
