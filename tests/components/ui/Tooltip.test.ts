import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { expect, test } from "vitest";
import Tooltip from "@components/ui/Tooltip.astro";

test("气泡在同一页依次编号，新页面从 1 开始，触发器指向对应的提示", async () => {
  const container = await AstroContainer.create();
  const page: App.Locals = {};
  const render = (locals: App.Locals) =>
    container.renderToString(Tooltip, { props: { text: "提示" }, locals });

  for (const [html, id] of [
    [await render(page), "tooltip-1"],
    [await render(page), "tooltip-2"],
    [await render({}), "tooltip-1"],
  ]) {
    const popup = html.match(/<span\b[^>]*role="tooltip"[^>]*>/)?.[0];
    expect(html).toContain(`aria-describedby="${id}"`);
    expect(popup).toContain(`id="${id}"`);
  }
});

test("保留触发器和方向，提示内容按纯文本转义，负延迟归零", async () => {
  const container = await AstroContainer.create();
  const html = await container.renderToString(Tooltip, {
    props: { text: "<b>示例</b>", label: "更多", side: "left", delayDuration: -10 },
    slots: { default: "查看" },
  });

  expect(html).toContain("查看");
  expect(html).toContain('tabindex="0"');
  expect(html).toContain('aria-label="更多"');
  expect(html).toContain('data-side="left"');
  expect(html).toMatch(/--tooltip-delay:\s*0ms/);
  expect(html).toContain("&lt;b&gt;示例&lt;/b&gt;");
});
