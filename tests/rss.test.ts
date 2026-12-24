import { getCollection } from "astro:content";
import { expect, test, vi } from "vitest";
import { GET } from "@pages/rss.xml";

vi.hoisted(() => {
  vi.stubEnv("HASH", "false");
  vi.stubEnv("BASE_URL", "/blog/");
});
vi.mock("astro:content", () => ({ getCollection: vi.fn() }));

test("RSS 按日期倒序收录已发布文章，使用站点地址并转义封面参数", async () => {
  const data = { author: "A & B", date: new Date("2026-12-08"), draft: false };
  vi.mocked(getCollection).mockResolvedValue([
    { id: "first?1#2", collection: "posts", data: { ...data, title: "", description: null } },
    { id: "draft", collection: "posts", data: { ...data, title: "草稿", draft: true } },
    {
      id: "2026/12/09/中文",
      collection: "posts",
      data: {
        ...data,
        title: "新\u0001文章",
        date: new Date("2026-12-09"),
        category: "随笔",
        tags: ["随笔", "博客"],
        cover: "/cover.webp?w=400&h=300",
      },
    },
  ]);

  const response = await GET({
    site: new URL("https://example.com/"),
    url: new URL("http://localhost/blog/rss.xml"),
  });
  const xml = await response.text();

  expect(xml.match(/<item>/g)).toHaveLength(2);
  expect(xml).toMatch(/<title>新文章<\/title>.*<title>first\?1#2<\/title>/s);
  expect(xml).toContain("<link>https://example.com/blog/</link>");
  expect(xml).toContain('href="https://example.com/blog/rss.xml"');
  expect(xml).toContain("<link>https://example.com/blog/posts/first%253F1%25232/</link>");
  expect(xml).toContain(
    `<link>https://example.com/blog/posts/2026/12/09/${encodeURIComponent("中文")}/</link>`,
  );
  expect(xml.match(/<category>/g)).toHaveLength(2);
  expect(xml).toContain('<media:thumbnail url="https://example.com/cover.webp?w=400&amp;h=300"');
  expect(xml).toContain("<dc:creator>A &amp; B</dc:creator>");
});
