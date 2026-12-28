import { getCollection } from "astro:content";
import { expect, test, vi } from "vitest";
import { GET } from "@pages/atom.xml";

vi.hoisted(() => {
  vi.stubEnv("BASE_URL", "/blog/");
});
vi.mock("astro:content", () => ({ getCollection: vi.fn() }));

const url = new URL("http://localhost/blog/atom.xml");

test("Atom 用最新公开文章的发布时间标记订阅源，每篇文章沿用自己的发布时间", async () => {
  const first = new Date("2026-12-08");
  const latest = new Date("2026-12-09T10:30:00+08:00");
  const data = { author: "A & B", title: "旧文章", date: first };
  vi.mocked(getCollection).mockResolvedValue([
    { id: "first", collection: "posts", data },
    {
      id: "draft",
      collection: "posts",
      data: { ...data, date: new Date("2026-12-10"), draft: true },
    },
    {
      id: "latest",
      collection: "posts",
      data: {
        ...data,
        date: latest,
        title: "新\u0001文章 & <示例>",
        description: "第一行 & 第二行",
        category: '分类 "A"',
        tags: ['分类 "A"', "博客"],
        cover: "/cover.webp?w=400&h=300",
      },
    },
  ]);

  const response = await GET({ site: new URL("https://example.com/"), url });
  const xml = await response.text();
  expect(response.headers.get("Content-Type")).toContain("application/atom+xml");
  expect(xml).toContain('xmlns="http://www.w3.org/2005/Atom"');
  expect(xml).toContain('href="https://example.com/blog/atom.xml"');
  expect(xml).toContain("<id>https://example.com/blog/posts/latest/</id>");
  const updates = Array.from(xml.matchAll(/<updated>(.*?)<\/updated>/g), (match) => match[1]);
  expect(updates).toEqual([latest, latest, first].map((date) => date.toISOString()));
  expect(xml).toContain(`<published>${latest.toISOString()}</published>`);
  expect(xml).toContain("<title>新文章 &amp; &lt;示例&gt;</title>");
  expect(xml).toContain("<name>A &amp; B</name>");
  expect(xml).toContain("<summary>第一行 &amp; 第二行</summary>");
  expect(xml.match(/<category\b/g)).toHaveLength(2);
  expect(xml).toContain('term="分类 &quot;A&quot;"');
  expect(xml).toContain('url="https://example.com/cover.webp?w=400&amp;h=300"');
});

test("没有公开文章时 Atom 使用构建时间，没有 site 时沿用请求地址", async ({ onTestFinished }) => {
  vi.mocked(getCollection).mockResolvedValue([]);
  const now = new Date("2026-12-25T01:00:00Z");
  vi.useFakeTimers({ now });
  onTestFinished(() => {
    vi.useRealTimers();
  });
  const xml = await (await GET({ site: undefined, url })).text();
  expect(xml).toContain('href="http://localhost/blog/atom.xml"');
  expect(xml).toContain(`<updated>${now.toISOString()}</updated>`);
  expect(xml).not.toContain("<entry>");
});
