import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { expect, test } from "vitest";
import Tags from "@components/Tags.astro";

const tags = ["博客", "前端", "设计", "摄影", "旅行"];

async function render(items: string[] | null, limit?: number) {
  const container = await AstroContainer.create();
  return container.renderToString(Tags, { props: { tags: items, limit } });
}

test("没有标签或没有可用位置时省略列表", async () => {
  expect(await render(null)).not.toContain("<ul");
  expect(await render([])).not.toContain("<ul");
  expect(await render(tags, 0)).not.toContain("<ul");
});

test("未设置上限或刚好占满时显示所有标签", async () => {
  for (const html of [await render(tags), await render(tags, 5)]) {
    expect(html.match(/<li\b/g)).toHaveLength(5);
    expect(html).toContain("旅行");
    expect(html).not.toContain('role="tooltip"');
  }
});

test("超过四个时前三个直接显示，第四个位置用省略号提示其余标签", async () => {
  const html = await render(tags, 4);

  expect(html.match(/<li\b/g)).toHaveLength(4);
  expect(html).toMatch(/博客.*前端.*设计.*…/s);
  expect(html).toMatch(/role="tooltip"[^>]*>\s*摄影, 旅行\s*<\/span>/);
});

test("只有一个位置时省略号包含所有标签", async () => {
  const html = await render(tags, 1);

  expect(html.match(/<li\b/g)).toHaveLength(1);
  expect(html).toContain(tags.join(", "));
});
