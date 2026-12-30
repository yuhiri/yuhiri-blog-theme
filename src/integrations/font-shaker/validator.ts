import { glob, readFile } from "node:fs/promises";
import { basename, join } from "node:path";
import { parse, type DefaultTreeAdapterTypes } from "parse5";
import { parse as parseCSS } from "postcss";
import { ignoredTags } from "./collector.ts";
import type { FontSubset } from "./shaker.ts";

// 渲染插件会在 code 和 math 标签外生成额外节点，整个容器都不按文楷校验。
const ignoredClasses = new Set(["katex", "katex-display", "katex-error", "expressive-code"]);

type PageFont = Pick<FontSubset, "family" | "original" | "retained"> & {
  files: { filename: string; range: string }[];
};
type FontSource = { family: string; filename: string; range: string };

/** Lightning CSS 可将 U+4E00-4EFF 压缩成 U+4E??，比较前还原为闭区间。 */
function normalizeRange(value: string) {
  return value
    .toUpperCase()
    .replace(/\s/g, "")
    .replace(
      /U\+([\dA-F]*\?+)/g,
      (_, pattern: string) => `U+${pattern.replaceAll("?", "0")}-${pattern.replaceAll("?", "F")}`,
    );
}

/** 同一字体族有多个分片，保留每条声明的 URL 和字符范围。 */
function fontSources(css: string) {
  const sources: FontSource[] = [];
  parseCSS(css).walkAtRules("font-face", (rule) => {
    let family = "";
    let src = "";
    let range = "";
    for (const node of rule.nodes ?? []) {
      if (node.type !== "decl") continue;
      if (node.prop === "font-family") family = node.value.replace(/^["']|["']$/g, "");
      if (node.prop === "src") src = node.value;
      if (node.prop === "unicode-range") range = normalizeRange(node.value);
    }
    const path = /url\(\s*["']?([^"')?#]+)/i.exec(src)?.[1];
    if (family && path) sources.push({ family, filename: basename(path.trim()), range });
  });
  return sources;
}

/** 用 HTML 解析器还原字符实体，按页面收集正文字符、本地样式表路径和内联字体声明。 */
function inspectPage(page: string, html: string) {
  // 虚拟站点用于解析相对路径和根路径。只读同源的构建产物，不请求外部样式表。
  const base = new URL(page, "https://build.invalid/");
  const stylesheets = new Set<string>();
  const inline: FontSource[] = [];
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
            inline.push(...fontSources(child.value));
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
  load: (path: string) => Promise<FontSource[]>,
) {
  const { stylesheets, inline, characters, usesLayout } = inspectPage(page, html);
  const sheets = await Promise.all([...stylesheets].map((path) => load(path)));
  const sources = inline.concat(...sheets);
  const usesWenKai = sources.some((source) => fonts.some(({ family }) => source.family === family));
  if (!usesLayout && !usesWenKai) return false;
  // 不推测浏览器为每段文字选用的字重。每个参与校验的字体族都须保留原本支持的正文字符。
  for (const { family, files, original, retained } of fonts) {
    const faces = sources.filter((source) => source.family === family);
    for (const { filename, range } of files) {
      const face = faces.find((source) => source.filename === filename);
      if (face?.range !== range) {
        throw new Error(`${page} 文楷分片缺失或范围错误：${family} / ${filename}`);
      }
    }
    if (faces.length !== files.length) {
      throw new Error(`${page} 的 ${family} 存在多余的字体声明`);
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
  const assets = await Array.fromAsync(glob("**/*.woff2", { cwd: dir }));
  for (const font of subsets) {
    const files = [];
    for (const shard of font.shards) {
      const name = basename(shard.path, ".woff2");
      const matches = assets.filter((file) => basename(file).startsWith(`${name}.`));
      if (matches.length !== 1 || !(await readFile(join(dir, matches[0]))).equals(shard.bytes)) {
        throw new Error(`构建产物缺少正确的 ${name} 分片，请检查 global.css 的字体引用。`);
      }
      files.push({ filename: basename(matches[0]), range: shard.range });
    }
    fonts.push({ ...font, files });
  }

  const cache = new Map<string, Promise<FontSource[]>>();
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
