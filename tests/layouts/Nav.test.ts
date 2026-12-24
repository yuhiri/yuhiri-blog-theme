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
      { label: "关于", children: [] },
      { label: "首页", href: "/" },
    ],
  },
}));

test("按配置顺序渲染两级导航，分组和未配置地址的项目不生成链接", async () => {
  const container = await AstroContainer.create();
  const html = await container.renderToString(Nav);

  expect(html.match(/<li\b/g)).toHaveLength(5);
  expect(html).toMatch(/<button\b.*?专栏.*?<\/button>\s*<ul\b/s);
  expect(html).toMatch(/随笔.*?摄影.*?<\/ul>.*?关于.*?首页/s);
  expect(html).toContain('data-icon="mdi:folder"');
  expect(html).toMatch(/<span\b[^>]*>\s*关于\s*<\/span>/);
  const links = Array.from(html.matchAll(/<a\b[^>]*href="([^"]+)"/g), (match) => match[1]);
  expect(links).toEqual(["/notes/", "/"]);
});
