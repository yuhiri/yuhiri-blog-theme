import type { ImageMetadata } from "astro";
import { getImage } from "astro:assets";
import { beforeEach, expect, test, vi } from "vitest";
import { getShareImage } from "@utils/share-image";

vi.mock("astro:assets", () => ({
  getImage: vi.fn(async () => ({ src: "/assets/share.png" })),
}));

const site = new URL("https://example.com/");

beforeEach(() => {
  vi.clearAllMocks();
});

test("本地封面转为 PNG 后使用生成的绝对地址", async () => {
  const cover: ImageMetadata = { src: "/cover.webp", width: 800, height: 450, format: "webp" };

  await expect(getShareImage(cover, site)).resolves.toBe("https://example.com/assets/share.png");
  expect(getImage).toHaveBeenCalledWith({ src: cover, format: "png" });
});

test("字符串封面直接解析，已有的 CDN 地址不经过图片服务", async () => {
  const remote = "https://cdn.example.org/cover.webp?w=800";

  await expect(getShareImage(remote, site)).resolves.toBe(remote);
  await expect(getShareImage("/cover.jpg", site)).resolves.toBe("https://example.com/cover.jpg");
  expect(getImage).not.toHaveBeenCalled();
});

test("缺少封面或无法解析为绝对地址时省略分享图", async () => {
  await expect(getShareImage(null, site)).resolves.toBeUndefined();
  await expect(getShareImage(undefined, site)).resolves.toBeUndefined();
  await expect(getShareImage("/cover.png")).resolves.toBeUndefined();
  expect(getImage).not.toHaveBeenCalled();
});
