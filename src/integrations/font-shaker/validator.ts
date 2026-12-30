import { glob, readFile } from "node:fs/promises";
import { basename, join } from "node:path";
import { parse, type DefaultTreeAdapterTypes } from "parse5";
import { parse as parseCSS } from "postcss";
import { ignoredTags } from "./collector.ts";
import type { FontSubset } from "./shaker.ts";

// 渲染插件会在 code 和 math 标签外生成额外节点，整个容器都不按文楷校验。
const ignoredClasses = new Set(["katex", "katex-display", "katex-error", "expressive-code"]);

type PageFont = Pick<FontSubset, "family" | "original" | "retained"> & { filename: string };

/** 每个文楷字体族只有一份子集。检查实际 src，避免只声明了字体族却引用了错误的字重。 */
function fontSources(css: string) {
  const sources = new Map<string, string>();
  parseCSS(css).walkAtRules("font-face", (rule) => {
    let family = "";
    let src = "";
    for (const node of rule.nodes ?? []) {
      if (node.type !== "decl") continue;
      if (node.prop === "font-family") family = node.value.replace(/^["']|["']$/g, "");
      if (node.prop === "src") src = node.value;
    }
    if (family && src) sources.set(family, src);
  });
  return sources;
}

/** 用 HTML 解析器还原字符实体，按页面收集正文字符、本地样式表路径和内联字体声明。 */
function inspectPage(page: string, html: string) {
  // 虚拟站点用于解析相对路径和根路径。只读同源的构建产物，不请求外部样式表。
  const base = new URL(page, "https://build.invalid/");
  const stylesheets = new Set<string>();
  const inline: Map<string, string>[] = [];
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
            inline.push(fontSources(child.value));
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
  fonts: PageFont[],
  load: (path: string) => Promise<Map<string, string>>,
) {
  const { stylesheets, inline, characters, usesLayout } = inspectPage(page, html);
  const styles = [...inline, ...(await Promise.all([...stylesheets].map((path) => load(path))))];
  const usesWenKai = styles.some((sheet) => fonts.some(({ family }) => sheet.has(family)));
  if (!usesLayout && !usesWenKai) return false;
  // 不推测浏览器为每段文字选用的字重。每个参与校验的字体族都须保留原本支持的正文字符。
  for (const { family, filename, original, retained } of fonts) {
    if (!styles.some((sheet) => sheet.get(family)?.includes(filename))) {
      throw new Error(`${page} 缺少文楷样式或引用错误：${family} 应使用 ${filename}`);
    }
    for (const character of characters) {
      const point = character.codePointAt(0)!;
      if (original.has(point) && !retained.has(point)) {
        const hex = point.toString(16).toUpperCase().padStart(4, "0");
        throw new Error(
          `${page} 的 ${family} 缺少「${character}」(U+${hex})，请将该字符加入 fontShaker 的 extraCharacters。`,
        );
      }
    }
  }
  return true;
}

/** 即使 SSR 没有预渲染页面，也要核对客户端实际输出的是裁剪后的字体。 */
export async function validateOutput(dir: string, subsets: FontSubset[]) {
  const fonts: PageFont[] = [];
  for (const font of subsets) {
    const name = basename(font.path, ".woff2");
    const files = await Array.fromAsync(glob(`**/${name}*.woff2`, { cwd: dir }));
    if (files.length !== 1 || !(await readFile(join(dir, files[0]))).equals(font.bytes)) {
      throw new Error(`构建产物缺少正确的 ${name} 子集，请检查 global.css 的字体引用。`);
    }
    fonts.push({ ...font, filename: basename(files[0]) });
  }

  const cache = new Map<string, Promise<Map<string, string>>>();
  function load(path: string) {
    if (!cache.has(path)) cache.set(path, readFile(join(dir, path), "utf8").then(fontSources));
    return cache.get(path)!;
  }

  let checked = 0;
  for await (const page of glob("**/*.html", { cwd: dir })) {
    const html = await readFile(join(dir, page), "utf8");
    if (await validatePage(page, html, fonts, load)) checked++;
  }
  return checked;
}
