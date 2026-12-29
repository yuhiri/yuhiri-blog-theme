import { expect, test, vi } from "vitest";
import { publishedText } from "../../src/integrations/font-shaker/collector";
import { coverage, shake } from "../../src/integrations/font-shaker/shaker";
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

// 模拟 npm 包的数字分片路径，否则筛选器会把规则当作未知来源直接保留。
function face(range: string, family = "WenKai") {
  return `@font-face{font-family:"${family}";src:url("./1.woff2");unicode-range:${range}}`;
}

test("保留所有命中及无法判定的规则，不改写顺序、相对路径和其他样式", () => {
  const kept = [
    "body{color:red}",
    face("U+41"),
    face("U+30-41"),
    face("u+266?"),
    face("U+20, U+1F600"),
    face("U+42, invalid"),
    face("U+45-42"),
    "@font-face{font-family:Other;src:local(Other)}",
  ].join("");
  // A 同时命中两条规则，♥ 命中通配符，😀 检查补充平面的码点。
  const result = shake(kept + face("U+42-45"), [0x41, 0x2665, 0x1f600]);
  expect(result.css).toBe(kept);
});

test("按页面和字体检查最终 CSS，忽略原字体不支持的字、代码和远程样式", async () => {
  // 两种字体原本都有「龘」，只有内联的 Medium 丢了这个字。🚀 则从未受支持。
  const original = coverage(face("U+41,U+9F98") + face("U+41,U+9F98", "Medium"));
  const load = vi.fn(async () => coverage(face("U+41,U+9F98")));
  const html = `<link href="/assets/site.css" rel="stylesheet">
    <link rel="stylesheet" href="https://example.org/code.css">
    <style>${face("U+41", "Medium")}</style>
    <body>A🚀<pre>龘</pre><script>龘</script><span class="katex">龘</span></body>`;
  await validatePage("posts/index.html", html, original, load);
  expect(load).toHaveBeenCalledExactlyOnceWith("assets/site.css");
  await expect(
    validatePage("posts/index.html", html.replace("A🚀", "&#x9F98;"), original, load),
  ).rejects.toThrow(/posts\/index.html.*Medium.*龘.*U\+9F98.*extraCharacters/i);
});

test("跳过独立的 404，但不能跳过整份字体样式丢失的站点页面", async () => {
  const original = coverage(face("U+41"));
  const load = async () => coverage("");
  await expect(validatePage("404.html", "<body>A</body>", original, load)).resolves.toBe(false);
  await expect(
    validatePage("index.html", '<main id="main">A</main>', original, load),
  ).rejects.toThrow(/index\.html.*文楷/);
});
