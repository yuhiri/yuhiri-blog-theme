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

test("订阅页按配置预览最新公开文章，整张卡片直接链接到原文", async () => {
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
  const cards = [...html.matchAll(/<a\b[^>]*href="\/blog\/posts\/([^"]+)\/"[^>]*>(.*?)<\/a>/gs)];
  expect(cards.map((card) => card[1])).toEqual([
    "post-7",
    expect.stringMatching(/^[a-f0-9]{16}$/),
    "post-5",
  ]);
  expect(cards[0][2]).toMatch(/文章7.*摘要7.*随笔.*2026-12-07/s);
  expect(cards[1][2]).toMatch(/无摘要.*2026-12-06/s);
  expect(cards[1][2]).not.toContain("<p");
  expect(html).not.toContain("<details");
});

test("没有公开文章时仍可发现和选择两种订阅源，默认使用 RSS", async () => {
  vi.mocked(getCollection).mockResolvedValue([]);
  const html = await renderPage();
  const main = html.match(/<main\b[^>]*>(.*?)<\/main>/s)?.[1] ?? "";
  const links = Array.from(main.matchAll(/<a\b[^>]*href="([^"]+)"/g), (match) => match[1]);

  expect(main).toMatch(/订阅地址.*如何订阅.*Feedly.*NetNewsWire.*最近更新.*暂无公开文章/s);
  expect(html).toContain('href="/blog/rss/"');
  expect(links).toEqual(["https://example.com/blog/rss.xml", "https://example.com/blog/atom.xml"]);
  expect(main).toMatch(/<input\b[^>]*\bchecked[^>]*>\s*RSS 2\.0/);
  expect(main).toContain("Atom 1.0");
  const addresses = Array.from(main.matchAll(/<code\b[^>]*>(.*?)<\/code>/gs), (match) =>
    match[1].trim(),
  );
  expect(addresses).toEqual(links);
  const alternates = html.match(/<link\b[^>]*rel="alternate"[^>]*>/g) ?? [];
  for (const [index, format] of ["rss", "atom"].entries()) {
    expect(alternates[index]).toContain(`type="application/${format}+xml"`);
    expect(alternates[index]).toContain(`href="${links[index]}"`);
  }
});
