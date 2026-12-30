import { glob, readFile } from "node:fs/promises";
import { join } from "node:path";
import { parseFrontmatter } from "astro/markdown";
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
 * 提取列表和详情页会展示的字段与正文，草稿返回空串。
 * draft 缺省值与内容集合保持一致：文章默认是草稿，独立页面默认发布。
 */
export function publishedText(source: string, collection: "posts" | "pages", mdx = false) {
  const { frontmatter: data, content } = parseFrontmatter(source);
  if (collection === "posts" ? data.draft !== false : data.draft === true) return "";

  const parse = mdx ? mdxToHast : markdownToHast;
  // Astro 会先去掉正文首尾空白，否则首行的四个空格可能让正文被误判为代码。
  // 表情也要按站点配置展开，例如 :sunny: 实际显示的是 ☀️。
  const tree = parse(content.trim(), {
    features: { rawHtml: true, math: true, gfm: true, smartPunctuation: true },
    mdastPlugins: [satteriEmoji({ shortcodes: ["github"] })],
    position: false,
  });
  const fields = [data.title, data.description, data.category, ...(data.tags ?? [])];
  return fields.join("") + bodyText(tree);
}

/**
 * 从项目根目录收集站点文案和已发布内容，用 extraCharacters 补足动态文案。
 * 按码点去重、排序，让相同字符集在文章顺序改变后仍能复用字体缓存。
 */
export async function collectCharacters(root: string, extraCharacters: string) {
  const points = new Set<number>();
  function add(text: string) {
    // 按码点遍历，避免把生僻汉字或 Emoji 拆成两个 UTF-16 码元。
    for (const character of text) {
      const point = character.codePointAt(0)!;
      if (point >= 32) points.add(point);
    }
  }

  // 预留从空格到 ~ 的可打印 ASCII 和常用标点，覆盖日期、数字等可变文本。
  for (let point = 32; point <= 126; point++) points.add(point);
  add("，。！？；：、‘’“”【】《》（）—…·「」『』〔〕｛｝〜～￥€£–↩");
  add(extraCharacters);
  // 直接读取配置和组件源码，不执行它们，也能保留点击后才出现的提示文案。
  add(await readFile(join(root, "yuhiri.config.ts"), "utf8"));
  for await (const path of glob("src/**/*.astro", { cwd: root })) {
    add(await readFile(join(root, path), "utf8"));
  }
  for (const collection of ["posts", "pages"] as const) {
    for await (const path of glob(`content/${collection}/**/*.{md,mdx}`, { cwd: root })) {
      const source = await readFile(join(root, path), "utf8");
      add(publishedText(source, collection, path.endsWith(".mdx")));
    }
  }
  return [...points].sort((left, right) => left - right);
}
