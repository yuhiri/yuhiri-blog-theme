import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, test, vi } from "vitest";
import {
  groupCharacters,
  publishedText,
  templateText,
} from "../../src/integrations/font-shaker/collector";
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
  const text = publishedText(post, "posts")!;
  expect(text.listing).toBe("标题描述分类标签");
  expect(text.body.replace(/\s/g, "")).toBe("正文文");
  expect(publishedText(post.replace("false", "true"), "posts")).toBeUndefined();
  expect(publishedText("草稿", "posts")).toBeUndefined();
  expect(publishedText('<Card>页{"式"}<code>码</code></Card>', "pages", true)?.body).toBe("页");
});

test("与 Astro 一致地去掉正文首尾空白并展开 GitHub 表情短码", () => {
  expect(publishedText("    Ω :sunny:", "pages")?.body).toContain("Ω ☀");
});

test("组件的命名和数字实体按显示字符进入公共片", () => {
  expect(templateText("<p>&copy; &#169; &#xA9;</p>")).toBe("<p>© © ©</p>");
});

test("公共字不重复进入正文，新增低码点不会移动其他区间的字", () => {
  const common = new Set([0x6587, 0x41]);
  const body = new Set([0x6587, ...Array.from({ length: 512 }, (_, index) => 0x5000 + index)]);
  const supported = new Set([...common, ...body, 0x20000, 0x4e00]);
  body.add(0x10ffff);
  const first = groupCharacters({ common, body }, supported);
  expect(first.get("content")).toHaveLength(512);

  body.add(0x20000);
  const before = groupCharacters({ common, body }, supported);
  expect(before.get("common")).toEqual([0x41, 0x6587]);
  expect([...before.values()].flat()).toHaveLength(515);
  expect([...before.values()].every((points) => points.length <= 512)).toBe(true);

  const after = groupCharacters({ common, body: body.add(0x4e00) }, supported);
  const other = [...before].find(([, points]) => points.includes(0x20000))!;
  expect(after.get(other[0])).toEqual(other[1]);
  expect(groupCharacters({ common, body: common }, supported).size).toBe(1);
});

test.each(["Regular", "Medium"] as const)(
  "%s 分别裁剪公共字和正文字，正文变化时复用公共片",
  async (style) => {
    const cache = await mkdtemp(join(tmpdir(), "wenkai-"));
    try {
      const common = new Set([0x41]);
      const body = new Set([0x41, 0x6587, 0x10ffff]);
      const font = await subset(style, { common, body }, cache);
      expect(font.original.has(0x42)).toBe(true);
      expect(font.retained).toEqual(new Set([0x41, 0x6587]));
      expect(font.shards.map((shard) => shard.range)).toEqual(["U+41", "U+6587"]);
      const next = await subset(style, { common, body: body.add(0x42) }, cache);
      expect(next.shards.map((shard) => shard.cached)).toEqual([true, false]);
      expect(next.shards[0].path).toBe(font.shards[0].path);
    } finally {
      await rm(cache, { recursive: true, force: true });
    }
  },
  15000,
);

const original = new Set([0x41, 0x9f98]);
const regular = {
  family: "WenKai",
  files: [
    { filename: "Regular-common.woff2", range: "U+41" },
    { filename: "Regular-content.woff2", range: "U+9F98" },
  ],
  original,
  retained: original,
};

test("按页面和字体检查最终 CSS，忽略原字体不支持的字、代码和远程样式", async () => {
  const medium = {
    family: "Medium",
    files: [{ filename: "Medium.woff2", range: "U+41" }],
    original,
    retained: new Set([0x41]),
  };
  const load = vi.fn(async () => []);
  const html = `<link href="/assets/site.css" rel="stylesheet">
    <link rel="stylesheet" href="https://example.org/code.css">
    <style>
      @font-face{font-family:WenKai;src:url(/assets/Regular-common.woff2);unicode-range:U+41}
      @font-face{font-family:WenKai;src:url(/assets/Regular-content.woff2);unicode-range:U+9f98}
      @font-face{font-family:Medium;src:url(/assets/Medium.woff2);unicode-range:U+41}
    </style>
    <body>A🚀<pre>龘</pre><script>龘</script><span class="katex">龘</span></body>`;
  await validatePage("posts/index.html", html, [regular, medium], load);
  expect(load).toHaveBeenCalledExactlyOnceWith("assets/site.css");
  await expect(
    validatePage("index.html", html.replace("U+9f98", "U+41"), [regular], load),
  ).rejects.toThrow(/Regular-content\.woff2/);
  await expect(
    validatePage("index.html", html.replace("common.woff2", "common.woff2.bak"), [regular], load),
  ).rejects.toThrow(/Regular-common\.woff2/);
  await expect(
    validatePage("posts/index.html", html.replace("A🚀", "&#x9F98;"), [regular, medium], load),
  ).rejects.toThrow(/posts\/index.html.*Medium.*龘.*U\+9F98.*extraCharacters/i);
});

test("跳过独立的 404，但不能跳过整份字体样式丢失的站点页面", async () => {
  const load = async () => [];
  await expect(validatePage("404.html", "<body>A</body>", [regular], load)).resolves.toBe(false);
  await expect(
    validatePage("index.html", '<main id="main">A</main>', [regular], load),
  ).rejects.toThrow(/index\.html.*文楷/);
});
