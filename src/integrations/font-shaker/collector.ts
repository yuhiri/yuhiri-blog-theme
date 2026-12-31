import { glob, readFile } from "node:fs/promises";
import { join } from "node:path";
import { parseFrontmatter } from "astro/markdown";
import { parseFragment } from "parse5";
import { markdownToHast, mdxToHast, type HastNode } from "satteri";
import { satteriEmoji } from "satteri-emoji";

/** 收集和校验正文时都排除这些子树。代码和公式另用字体，脚本等不属于正文。 */
export const ignoredTags = new Set([
  "head",
  "script",
  "style",
  "template",
  "noscript",
  "svg",
  "math",
  "pre",
  "code",
]);

/** 只读静态文本。MDX 组件可以包含正文，但属性和表达式不参与收集。 */
function bodyText(node: HastNode): string {
  if (node.type === "text") return node.value;
  if (!("children" in node)) return "";
  // 普通 HTML 节点用 tagName，MDX 的 JSX 节点用 name。
  const tag = "tagName" in node ? node.tagName : "name" in node ? node.name : null;
  if (tag && ignoredTags.has(tag)) return "";
  return node.children.map(bodyText).join("");
}

/**
 * 列表字段放进公共片，访问首页时不必下载正文字体。草稿不参与分片。
 * draft 缺省值与内容集合保持一致：文章默认是草稿，独立页面默认发布。
 */
export function publishedText(source: string, collection: "posts" | "pages", mdx = false) {
  const { frontmatter: data, content } = parseFrontmatter(source);
  if (collection === "posts" ? data.draft !== false : data.draft === true) return;

  const parse = mdx ? mdxToHast : markdownToHast;
  // Astro 会先去掉正文首尾空白，否则首行的四个空格可能让正文被误判为代码。
  // 表情也要按站点配置展开，例如 :sunny: 实际显示的是 ☀️。
  const tree = parse(content.trim(), {
    features: { rawHtml: true, math: true, gfm: true, smartPunctuation: true },
    mdastPlugins: [satteriEmoji({ shortcodes: ["github"] })],
    position: false,
  });
  const fields = [data.title, data.description, data.category, ...(data.tags ?? [])];
  return { listing: fields.join(""), body: bodyText(tree) };
}

/** Astro 模板中的 &copy; 等实体会显示为单个字符，不能等到扫描文章正文时才收集。 */
export function templateText(source: string) {
  return source.replace(/&(?:#\d+|#x[\da-f]+|[a-z][\da-z]*);/gi, (entity) => {
    const [node] = parseFragment(entity).childNodes;
    return "value" in node ? node.value : entity;
  });
}

export interface SiteCharacters {
  common: Set<number>;
  body: Set<number>;
}

/**
 * 公共片优先。每片最多 512 个码点，避免小站为稀疏的汉字区间下载大量小文件。
 * 只对超限的区间二分，边界取自 Unicode 全集而非字符排名，新增字符不会挤动相邻片。
 */
export function groupCharacters({ common, body }: SiteCharacters, supported: Set<number>) {
  const groups = new Map<string, number[]>();
  function sorted(points: Set<number>) {
    return [...points.intersection(supported)].sort((left, right) => left - right);
  }
  function split(name: string, points: number[], start = 0, end = 0x110000) {
    if (!points.length) return;
    if (points.length <= 512) {
      groups.set(start ? `${name}-${start.toString(16)}` : name, points);
      return;
    }
    const middle = (start + end) / 2;
    const lower = points.filter((point) => point < middle);
    split(name, lower, start, middle);
    split(name, points.slice(lower.length), middle, end);
  }

  split("common", sorted(common));
  split("content", sorted(body.difference(common)));
  return groups;
}

/** 从项目根目录收集站点文案和已发布内容，用 extraCharacters 补足动态文案。 */
export async function collectCharacters(
  root: string,
  extraCharacters: string,
): Promise<SiteCharacters> {
  const common = new Set<number>();
  const body = new Set<number>();
  function add(text: string, points = common) {
    // 按码点遍历，避免把生僻汉字或 Emoji 拆成两个 UTF-16 码元。
    for (const character of text) {
      const point = character.codePointAt(0)!;
      if (point >= 32) points.add(point);
    }
  }

  // 预留从空格到 ~ 的可打印 ASCII 和常用标点，覆盖日期、数字等可变文本。
  for (let point = 32; point <= 126; point++) common.add(point);
  add("，。！？；：、‘’“”【】《》（）—…·「」『』〔〕｛｝〜～￥€£–↩");
  add(extraCharacters);
  // 直接读取配置和组件源码，不执行它们，也能保留点击后才出现的提示文案。
  add(await readFile(join(root, "yuhiri.config.ts"), "utf8"));
  for await (const path of glob("src/**/*.astro", { cwd: root })) {
    add(templateText(await readFile(join(root, path), "utf8")));
  }
  for (const collection of ["posts", "pages"] as const) {
    const pattern = collection === "pages" ? "*.{md,mdx}" : "**/*.{md,mdx}";
    for await (const path of glob(`content/${collection}/${pattern}`, { cwd: root })) {
      const source = await readFile(join(root, path), "utf8");
      const text = publishedText(source, collection, path.endsWith(".mdx"));
      if (!text) continue;
      add(text.listing);
      add(text.body, body);
    }
  }
  return { common, body };
}
