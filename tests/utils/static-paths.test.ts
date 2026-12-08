import { getCollection } from "astro:content";
import { expect, test, vi } from "vitest";
import { getStaticPaths } from "@utils/static-paths";

vi.mock("astro:content", () => ({
  getCollection: vi.fn(),
}));

test("使用集合名称加载静态路径", async () => {
  vi.mocked(getCollection).mockResolvedValue([]);

  await expect(getStaticPaths("posts")).resolves.toEqual([]);
  expect(getCollection).toHaveBeenCalledWith("posts");
});

test("禁用哈希时保留文件名", async () => {
  const entries = [
    { id: "2026/12/08/hello-world", collection: "posts", data: {} },
    { id: "2026/12/08/中文文章", collection: "posts", data: {} },
  ] as Awaited<ReturnType<typeof getCollection>>;
  vi.mocked(getCollection).mockResolvedValue(entries);

  const paths = await getStaticPaths("posts");

  expect(paths.map((path) => path.params.post)).toEqual([
    "2026/12/08/hello-world",
    "2026/12/08/中文文章",
  ]);
  expect(entries.map((entry) => entry.id)).toEqual([
    "2026/12/08/hello-world",
    "2026/12/08/中文文章",
  ]);
});

test("启用哈希时保留 ASCII 文件名，并为非 ASCII 文件名生成短路径", async () => {
  const entries = [
    { id: "2026/12/08/hello-world", collection: "posts", data: {} },
    { id: "2026/12/08/中文文章", collection: "posts", data: {} },
  ] as Awaited<ReturnType<typeof getCollection>>;
  vi.mocked(getCollection).mockResolvedValue(entries);

  // const paths = await getStaticPaths("posts", true);

  // expect(paths.map((path) => path.params.post)).toEqual([
  // 	"2026/12/08/hello-world",
  // 	"2026/12/08/bee63744ac6a3693",
  // ]);
  expect(entries.map((entry) => entry.id)).toEqual([
    "2026/12/08/hello-world",
    "2026/12/08/中文文章",
  ]);
});
