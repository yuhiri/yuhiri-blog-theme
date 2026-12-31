import { z } from "astro/zod";
import { describe, expect, test } from "vitest";
import { collections } from "../src/content.config";

// The collections type is unknown, so declare the fields needed by the test.
const contentCollections = collections as {
  posts: { schema: (context: { image: () => z.ZodType }) => z.ZodType };
  pages: { schema: z.ZodType };
};

// Mock image validation without reading actual image files.
const image = () =>
  z
    .string()
    .startsWith("./")
    .transform((src) => ({
      src,
      width: 1200,
      height: 630,
      format: "webp",
    }));

const postsSchema = contentCollections.posts.schema({ image });

// mock data
const post = {
  title: "Hello, world!",
  author: "Yuhiri",
  date: new Date("2026-12-08"),
  category: "随笔",
};

describe("文章内容 schema", () => {
  test("使用必填字段时设置草稿和评论默认值", () => {
    expect(postsSchema.parse(post)).toMatchObject({
      ...post,
      draft: true,
      comment: false,
    });
  });

  test("缺少必填字段或字段类型错误时拒绝文章", () => {
    expect(postsSchema.safeParse({ ...post, title: undefined }).success).toBe(false);
    expect(postsSchema.safeParse({ ...post, tags: "博客" }).success).toBe(false);
  });

  test("将逗号分隔的关键词转换为数组并去除空项", () => {
    const result = postsSchema.parse({
      ...post,
      keywords: "Git Commit Message 规范，提交信息, ,版本控制, ",
    });

    expect(result).toMatchObject({
      keywords: ["Git Commit Message 规范", "提交信息", "版本控制"],
    });
  });

  test("允许省略关键词，并拒绝非字符串关键词", () => {
    expect(postsSchema.parse(post)).not.toHaveProperty("keywords");
    expect(postsSchema.safeParse({ ...post, keywords: ["博客"] }).success).toBe(false);
  });

  test.each([
    ["外链", "https://example.com/cover.webp", "https://example.com/cover.webp"],
    ["public 路径", "/images/cover.webp", "/images/cover.webp"],
    ["本地图片", "./cover.webp", { src: "./cover.webp", width: 1200, height: 630, format: "webp" }],
  ])("接受%s封面", (_name, cover, expected) => {
    expect(postsSchema.parse({ ...post, cover })).toMatchObject({ cover: expected });
  });

  test("拒绝无效的封面值", () => {
    expect(postsSchema.safeParse({ ...post, cover: 42 }).success).toBe(false);
  });
});

test("页面默认启用正文排版、关闭评论，缺少标题时拒绝内容", () => {
  expect(contentCollections.pages.schema.parse({ title: "关于" })).toMatchObject({
    title: "关于",
    prose: true,
    comment: false,
  });
  expect(contentCollections.pages.schema.safeParse({}).success).toBe(false);
});

test("独立页面允许模板中的描述留空", () => {
  const page = { title: "关于", description: null, draft: true, prose: false };
  expect(contentCollections.pages.schema.parse(page)).toMatchObject(page);
});
