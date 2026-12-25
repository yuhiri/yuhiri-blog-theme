import { getCollection } from "astro:content";
import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { expect, test, vi } from "vitest";
import RssPage from "@pages/rss.astro";

vi.hoisted(() => {
  vi.stubEnv("BASE_URL", "/blog/");
  vi.stubEnv("HASH", "true");
});
vi.mock("astro:content", () => ({ getCollection: vi.fn() }));
vi.mock(import("YuhiriConfig"), async (importOriginal) => {
  const { default: config } = await importOriginal();
  return { default: { ...config, rss: { previewLimit: 3 } } };
});

async function renderPage() {
  const container = await AstroContainer.create();
  return container.renderToString(RssPage, {
    request: new Request("https://example.com/blog/rss/"),
  });
}

test("订阅页按配置预览最新公开文章，有摘要的条目组成默认收起的手风琴", async () => {
  vi.mocked(getCollection).mockResolvedValue(
    [4, 8, 6, 7, 5].map((day) => ({
      collection: "posts" as const,
      id: day === 6 ? "无摘要" : `post-${day}`,
      data: {
        title: day === 6 ? " " : `文章${day}`,
        date: new Date(Date.UTC(2026, 11, day)),
        category: day === 7 ? "随笔" : null,
        description: day === 6 ? " " : `摘要${day}`,
        draft: day === 8,
      },
    })),
  );

  const html = await renderPage();
  const slugs = Array.from(html.matchAll(/href="\/blog\/posts\/([^"]+)\/"/g), (match) => match[1]);
  expect(slugs).toEqual(["post-7", expect.stringMatching(/^[a-f0-9]{16}$/), "post-5"]);
  expect(html.match(/<details\b[^>]*>/g)).toEqual(Array(2).fill('<details name="rss-posts">'));
  expect(html).toMatch(/文章7.*随笔.*2026-12-07.*摘要7/s);
  expect(html).toMatch(/<a\b[^>]*href="\/blog\/posts\/[a-f0-9]{16}\/"[^>]*>.*?无摘要.*?<\/a>/s);
});

test("没有公开文章时订阅区只链接到完整 XML 地址，页脚指向订阅页", async () => {
  vi.mocked(getCollection).mockResolvedValue([]);
  const html = await renderPage();
  const main = html.match(/<main\b[^>]*>(.*?)<\/main>/s)?.[1] ?? "";
  const links = Array.from(main.matchAll(/<a\b[^>]*href="([^"]+)"/g), (match) => match[1]);

  expect(html).toContain("暂无公开文章");
  expect(html).toContain('href="/blog/rss/"');
  expect(links).toEqual(["https://example.com/blog/rss.xml"]);
  expect(main).toMatch(/<code\b[^>]*>\s*https:\/\/example\.com\/blog\/rss\.xml\s*<\/code>/);
});
