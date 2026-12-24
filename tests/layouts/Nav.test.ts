import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { expect, test, vi } from "vitest";
import Nav from "../../src/layouts/internal/header/Nav.astro";

vi.mock("YuhiriConfig", () => ({
  default: {
    navigators: [
      {
        label: "专栏",
        href: "/topics/",
        icon: "mdi:folder",
        children: [{ label: "随笔", href: "/notes/" }, { label: "摄影" }],
      },
      { label: "更多", children: [{ label: "友链", href: "/friends/" }] },
      { label: "关于", children: [] },
      { label: "首页", href: "/" },
    ],
  },
}));

test("有地址的分组只显示链接，无地址的分组保留展开按钮", async () => {
  const container = await AstroContainer.create();
  const html = await container.renderToString(Nav);

  expect(html.match(/<nav\b[^>]*\bid="nav"/g)).toHaveLength(1);
  expect(html).toMatch(/<a\b[^>]*href="\/topics\/"[^>]*>.*?专栏\s*<\/a>\s*<ul\b/s);
  expect(html.match(/data-icon="mdi:chevron-down"/g)).toHaveLength(1);
  expect(html).toMatch(/<button\b[^>]*aria-expanded="false"[^>]*>\s*更多.*?<\/button>\s*<ul\b/s);
  expect(html).toMatch(/随笔.*?摄影.*?<\/ul>.*?更多.*?友链.*?关于.*?首页/s);
  expect(html).toContain('data-icon="mdi:folder"');
  expect(html).toMatch(/<span\b[^>]*>\s*关于\s*<\/span>/);
  const links = Array.from(html.matchAll(/<a\b[^>]*href="([^"]+)"/g), (match) => match[1]);
  expect(links).toEqual(["/topics/", "/notes/", "/friends/", "/"]);
});
