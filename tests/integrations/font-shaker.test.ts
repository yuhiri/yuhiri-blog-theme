import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, test, vi } from "vitest";
import { publishedText } from "../../src/integrations/font-shaker/collector";
import { subset } from "../../src/integrations/font-shaker/shaker";
import { validatePage } from "../../src/integrations/font-shaker/validator";

test("只收集已发布内容的展示字段与正文，不执行 MDX 表达式", () => {
  const post = [
    "---",
    "title: 标题",
    "description: 描述",
    "category: 分类",
    "tags: [标签]",
    "draft: false",
    "---",
    "正文 `码` $算$ <!-- 注 -->",
    "",
    "~~~",
    "块",
    "~~~",
    "",
    "<div>文<code>秘</code></div>",
  ].join("\n");
  expect(publishedText(post, "posts").replace(/\s/g, "")).toBe("标题描述分类标签正文文");
  expect(publishedText(post.replace("false", "true"), "posts")).toBe("");
  expect(publishedText("草稿", "posts")).toBe("");
  expect(publishedText('<Card>页{"式"}<code>码</code></Card>', "pages", true)).toBe("页");
});

test("与 Astro 一致地去掉正文首尾空白并展开 GitHub 表情短码", () => {
  expect(publishedText("    Ω :sunny:", "pages")).toContain("Ω ☀");
});

test.each(["Regular", "Medium"] as const)(
  "%s 按实际用字裁剪 WOFF2，重复构建复用同一份子集",
  async (style) => {
    const cache = await mkdtemp(join(tmpdir(), "wenkai-"));
    try {
      const points = [0x41, 0x6587, 0x10ffff];
      const font = await subset(style, points, cache);
      expect(font.original.has(0x42)).toBe(true);
      expect(font.retained).toEqual(new Set([0x41, 0x6587]));
      expect(font.path).toContain(`LXGWWenKai-${style}.woff2`);
      const next = await subset(style, points, cache);
      expect(next.cached).toBe(true);
      expect(next.path).toBe(font.path);
    } finally {
      await rm(cache, { recursive: true, force: true });
    }
  },
  15000,
);

const original = new Set([0x41, 0x9f98]);
const regular = { family: "WenKai", filename: "Regular.woff2", original, retained: original };

test("按页面和字体检查最终 CSS，忽略原字体不支持的字、代码和远程样式", async () => {
  const medium = {
    family: "Medium",
    filename: "Medium.woff2",
    original,
    retained: new Set([0x41]),
  };
  const load = vi.fn(async () => new Map([["WenKai", "url(/assets/Regular.woff2)"]]));
  const html = `<link href="/assets/site.css" rel="stylesheet">
    <link rel="stylesheet" href="https://example.org/code.css">
    <style>@font-face{font-family:Medium;src:url(/assets/Medium.woff2)}</style>
    <body>A🚀<pre>龘</pre><script>龘</script><span class="katex">龘</span></body>`;
  await validatePage("posts/index.html", html, [regular, medium], load);
  expect(load).toHaveBeenCalledExactlyOnceWith("assets/site.css");
  await expect(
    validatePage("posts/index.html", html.replace("A🚀", "&#x9F98;"), [regular, medium], load),
  ).rejects.toThrow(/posts\/index.html.*Medium.*龘.*U\+9F98.*extraCharacters/i);
});

test("跳过独立的 404，但不能跳过整份字体样式丢失的站点页面", async () => {
  const load = async () => new Map<string, string>();
  await expect(validatePage("404.html", "<body>A</body>", [regular], load)).resolves.toBe(false);
  await expect(
    validatePage("index.html", '<main id="main">A</main>', [regular], load),
  ).rejects.toThrow(/index\.html.*文楷/);
});
