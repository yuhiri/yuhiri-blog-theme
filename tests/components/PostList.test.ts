import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { expect, test } from "vitest";
import PostList from "@components/PostList.astro";

test("按输入顺序渲染文章，链接使用路由参数并保留日期目录和尾斜杠", async () => {
  const container = await AstroContainer.create();
  const articles = [
    { title: "第一篇", post: "2026/12/17/first" },
    { title: "第二篇", post: "2026/12/18/second?1#2" },
  ].map(({ title, post }) => ({
    params: { post },
    props: { entry: { id: title, data: { title, date: new Date("2026-12-18") } } },
  }));
  const html = await container.renderToString(PostList, { props: { articles } });

  const links = Array.from(html.matchAll(/<a\b[^>]*href="([^"]+)"/g), (match) => match[1]);
  expect(links).toEqual(["/posts/2026/12/17/first/", "/posts/2026/12/18/second%253F1%25232/"]);
  expect(html).toMatch(/第一篇.*第二篇/s);
  expect(html.match(/<li\b/g)).toHaveLength(2);
});

test("空列表不生成文章卡片", async () => {
  const container = await AstroContainer.create();
  const html = await container.renderToString(PostList, { props: { articles: [] } });

  expect(html).toMatch(/<ul\b[^>]*>\s*<\/ul>/);
});
