import { glob, readFile } from "node:fs/promises";
import { join } from "node:path";
import { parse, type DefaultTreeAdapterTypes } from "parse5";
import { ignoredTags } from "./collector.ts";
import { coverage, covers, type Coverage } from "./shaker.ts";

// 渲染插件会在 code 和 math 标签外生成额外节点，整个容器都不按文楷校验。
const ignoredClasses = new Set(["katex", "katex-display", "katex-error", "expressive-code"]);

/** 用 HTML 解析器还原字符实体，按页面收集正文字符、本地样式表路径和内联字体声明。 */
function inspectPage(page: string, html: string) {
  // 虚拟站点用于解析相对路径和根路径。只读同源的构建产物，不请求外部样式表。
  const base = new URL(page, "https://build.invalid/");
  const stylesheets = new Set<string>();
  const inline: Coverage[] = [];
  const characters = new Set<string>();
  let usesLayout = false;

  function visit(node: DefaultTreeAdapterTypes.Node, inBody = false) {
    if ("value" in node && inBody) {
      for (const character of node.value) characters.add(character);
    }
    if (!("childNodes" in node)) return;
    if ("tagName" in node) {
      const attr = (name: string) => node.attrs.find((item) => item.name === name)?.value;
      if (node.tagName === "main" && attr("id") === "main") usesLayout = true;
      if (node.tagName === "link" && attr("rel") === "stylesheet") {
        const url = URL.parse(attr("href") ?? "", base);
        if (url?.origin === base.origin && url.pathname.endsWith(".css")) {
          stylesheets.add(url.pathname.slice(1));
        }
      }
      if (node.tagName === "style") {
        for (const child of node.childNodes) {
          if ("value" in child && /@font-face/i.test(child.value)) {
            inline.push(coverage(child.value));
          }
        }
      }
      // head 不贡献正文字符，但仍需遍历其中的 link 和 style。
      if (node.tagName !== "head" && ignoredTags.has(node.tagName)) return;
      const classes = attr("class")?.split(/\s+/);
      if (classes?.some((name) => ignoredClasses.has(name))) return;
    }
    for (const child of node.childNodes) visit(child, inBody || node.nodeName === "body");
  }

  visit(parse(html));
  return { stylesheets, inline, characters, usesLayout };
}

/**
 * 比对原始字体与当前页面引入的 CSS。常规页面缺少文楷样式或丢失字符时抛错。
 * 校验通过返回 true；没有使用站点布局和文楷的独立页面（如 404）返回 false。
 */
export async function validatePage(
  page: string,
  html: string,
  original: Coverage,
  load: (path: string) => Promise<Coverage>,
) {
  const { stylesheets, inline, characters, usesLayout } = inspectPage(page, html);
  const styles = [...inline, ...(await Promise.all([...stylesheets].map((path) => load(path))))];
  if (!styles.some((sheet) => [...original.keys()].some((family) => sheet.has(family)))) {
    // Main 组件的全局标记仍在，说明页面本应加载共享样式，不能当作独立页面跳过。
    if (usesLayout) throw new Error(`${page} 缺少文楷样式，请检查布局的 CSS 引用。`);
    return false;
  }
  // 不推测浏览器为每段文字选用的字重。每个参与校验的字体族都须保留原本支持的正文字符。
  for (const [family, ranges] of original) {
    const retained = styles.map((sheet) => sheet.get(family) ?? []);
    for (const character of characters) {
      const point = character.codePointAt(0)!;
      if (covers(ranges, point) && !retained.some((range) => covers(range, point))) {
        const hex = point.toString(16).toUpperCase().padStart(4, "0");
        throw new Error(
          `${page} 的 ${family} 缺少「${character}」(U+${hex})，请将该字符加入 fontShaker 的 extraCharacters。`,
        );
      }
    }
  }
  return true;
}

/** 返回实际校验的页面数。缓存仅在本次构建内共享，避免重复解析同一份布局 CSS。 */
export async function validateOutput(dir: string, original: Coverage) {
  const cache = new Map<string, Promise<Coverage>>();
  function load(path: string) {
    if (!cache.has(path)) cache.set(path, readFile(join(dir, path), "utf8").then(coverage));
    return cache.get(path)!;
  }

  let checked = 0;
  for await (const page of glob("**/*.html", { cwd: dir })) {
    const html = await readFile(join(dir, page), "utf8");
    if (await validatePage(page, html, original, load)) checked++;
  }
  return checked;
}
