import { readFileSync } from "node:fs";
import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { expect, test } from "vitest";
import { Header } from "@layouts";

test("页头使用外部字标并提供可访问的首页链接", async () => {
  const container = await AstroContainer.create();
  const html = await container.renderToString(Header);
  const logo = html.match(/<a\b[^>]*href="\/"[^>]*>.*?<\/a>/s)?.[0] ?? "";

  expect(logo).toContain('aria-label="Yuhiri 首页"');
  expect(logo).toContain("data-logo-intro");
  expect(logo).toContain("data-astro-reload");
  expect(logo).not.toContain("<svg");

  const image = logo.match(/<img\b[^>]*>/)?.[0] ?? "";
  expect(image).toContain('src="/logo.svg"');
  expect(image).toContain('crossorigin="anonymous"');
  expect(image).toContain('alt=""');
});

test("公开的字标提供静态状态，每个笔画都有对应的蒙版", () => {
  const logo = readFileSync("public/logo.svg", "utf8");
  expect(logo).toMatch(/<svg\b[^>]*id="still"/);
  const masks = Array.from(logo.matchAll(/<mask\b[^>]*id="([^"]+)"/g), (match) => match[1]);
  const strokes = Array.from(logo.matchAll(/mask="url\(#([^)]+)\)"/g), (match) => match[1]);
  expect(masks.length).toBeGreaterThan(0);
  expect(new Set(masks).size).toBe(masks.length);
  expect(strokes).toEqual(masks);
});
