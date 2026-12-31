import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { expect, test, vi } from "vitest";
import Page from "@pages/[page].astro";

vi.mock("@assets/css/prose.css?url", () => ({ default: "/prose.css" }));

test.each([true, false])("独立页面保留自定义标题和正文，prose=%s", async (prose) => {
  const container = await AstroContainer.create();
  const entry = {
    id: "about",
    collection: "pages",
    data: { title: "关于本站", prose },
    rendered: { html: "<h1>你好</h1><p>这是正文。</p>" },
  };
  const html = await container.renderToString(Page, { props: { entry } });
  const main = html.match(/<main\b[^>]*>(.*?)<\/main>/s)?.[1] ?? "";

  expect(html).toContain("<title>关于本站</title>");
  expect(main).toContain(entry.rendered.html);
  expect(main).not.toMatch(/<article|关于本站/);
  expect(main.includes('class="prose"')).toBe(prose);
  expect(html.includes('href="/prose.css"')).toBe(prose);
});
