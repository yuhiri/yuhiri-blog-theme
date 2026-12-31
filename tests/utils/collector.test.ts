import { getCollection } from "astro:content";
import { afterEach, expect, test, vi } from "vitest";
import { getAllPages, getAllPosts } from "@utils/collector";

vi.mock("astro:content", () => ({
  getCollection: vi.fn(),
}));

afterEach(() => {
  vi.unstubAllEnvs();
  vi.clearAllMocks();
});

test("使用集合名称加载静态路径", async () => {
  vi.mocked(getCollection).mockResolvedValue([]);

  await expect(getAllPosts()).resolves.toEqual([]);
  expect(getCollection).toHaveBeenCalledWith("posts");
});

test.each([
  ["false", "中文文章"],
  ["true", "7ae5cc65701c8ef8"],
])("HASH=%s 时只转换非 ASCII 文件名，保留目录和原始条目", async (hash, filename) => {
  vi.stubEnv("HASH", hash);
  vi.resetModules();
  const collector = await import("@utils/collector");
  vi.mocked(getCollection).mockResolvedValue([
    { id: "2026/12/08/hello-world", collection: "posts", data: { draft: false } },
    { id: "2026/12/08/中文文章", collection: "posts", data: { draft: false } },
  ]);

  const paths = await collector.getAllPosts();

  expect(paths.map((path) => path.params.post)).toEqual([
    "2026/12/08/hello-world",
    `2026/12/08/${filename}`,
  ]);
  expect(paths[1].props.entry.id).toBe("2026/12/08/中文文章");
});

test("文章默认排除草稿，预览时保留草稿", async () => {
  vi.mocked(getCollection).mockResolvedValue([
    { id: "published", collection: "posts", data: { draft: false } },
    { id: "draft", collection: "posts", data: { draft: true } },
  ]);

  expect((await getAllPosts()).map((path) => path.params.post)).toEqual(["published"]);
  expect((await getAllPosts(true)).map((path) => path.params.post)).toEqual(["published", "draft"]);
});

test("独立页面只生成一级路径，未声明草稿状态时默认发布", async () => {
  const page = { id: "关于", collection: "pages", data: { title: "关于" } } as const;
  vi.mocked(getCollection).mockResolvedValue([
    page,
    { ...page, id: "docs/关于" },
    { id: "private", collection: "pages", data: { draft: true } },
  ]);

  await expect(getAllPages()).resolves.toEqual([
    { params: { page: page.id }, props: { entry: page } },
  ]);
  expect(getCollection).toHaveBeenCalledWith("pages");
  expect(await getAllPages(true)).toHaveLength(2);
});
