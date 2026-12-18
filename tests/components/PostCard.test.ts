import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { expect, test } from "vitest";
import PostCard from "@components/PostCard.astro";

const post = {
  title: "山间散步",
  url: "posts/2026/12/17/walk/",
  date: new Date("2026-12-17T23:00:00Z"),
};

test("标题和封面链接到同一篇文章，并显示日期、分类、摘要和标签", async () => {
  const container = await AstroContainer.create();
  const html = await container.renderToString(PostCard, {
    props: {
      ...post,
      cover: { src: "/walk.png", width: 800, height: 450, format: "png" },
      category: "游记",
      description: "沿着溪水向山顶走。",
      tags: ["徒步", "摄影", "自然", "日落", "星空"],
    },
  });

  const links = Array.from(html.matchAll(/<a\b[^>]*href="([^"]+)"/g), (match) => match[1]);
  expect(links).toEqual([post.url, post.url]);
  expect(html).toMatch(/<h2\b[^>]*>.*?山间散步.*?<\/h2>/s);
  expect(html).toContain(`aria-label="${post.title}"`);
  expect(html).toContain("<picture");
  expect(html).toContain('datetime="2026-12-17"');
  expect(html).toContain("游记");
  expect(html).toContain("沿着溪水向山顶走。");
  expect(html).toMatch(/徒步.*摄影.*自然.*….*日落, 星空/s);
});

test("没有封面、有效分类、摘要或标签时只保留文章链接和日期", async () => {
  const container = await AstroContainer.create();
  const html = await container.renderToString(PostCard, {
    props: { ...post, cover: null, category: "  ", description: "\n", tags: [] },
  });

  expect(html).toContain(`href="${post.url}"`);
  expect(html).toContain("<time");
  expect(html).not.toContain("post-cover");
  expect(html).not.toContain("post-category");
  expect(html).not.toContain("post-description");
  expect(html).not.toContain("<ul");
});
