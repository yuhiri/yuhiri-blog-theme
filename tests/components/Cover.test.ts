import type { ImageMetadata } from "astro";
import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { expect, test, vi } from "vitest";
import Cover from "@components/Cover.astro";

test("CDN 和 public 封面由浏览器直接加载，渲染时不请求图片", async ({ onTestFinished }) => {
  const container = await AstroContainer.create();
  const request = vi.spyOn(globalThis, "fetch").mockRejectedValue(new Error("不应请求封面"));
  onTestFinished(() => request.mockRestore());

  for (const cover of ["https://gcore.jsdelivr.net/cover.webp?w=800", "/images/cover.webp"]) {
    const html = await container.renderToString(Cover, { props: { cover } });
    const image = html.match(/<img\b[^>]*>/)?.[0];
    expect(html).not.toContain("<picture");
    expect(image).toContain(`src="${cover}"`);
    expect(image).not.toContain("srcset=");
    expect(image).toContain('loading="lazy"');
    expect(image).toContain("this.dataset.loaded");
  }
  expect(request).not.toHaveBeenCalled();
});

test("本地封面按 AVIF、WebP 顺序提供图片源，并保留懒加载的回退图片", async () => {
  const container = await AstroContainer.create();
  const cover: ImageMetadata = { src: "/cover.png", width: 800, height: 450, format: "png" };
  const html = await container.renderToString(Cover, { props: { cover } });

  const formats = Array.from(html.matchAll(/<source\b[^>]*type="([^"]+)"/g), (match) => match[1]);
  expect(formats).toEqual(["image/avif", "image/webp"]);
  const fallback = html.match(/<img\b[^>]*>/)?.[0];
  expect(fallback).toMatch(/src="[^"]+"/);
  expect(fallback).toContain('loading="lazy"');
  expect(fallback).toContain('alt="cover"');
  expect(fallback).toContain("this.dataset.loaded");
});
