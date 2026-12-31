import { getCollection } from "astro:content";
import type { CollectionKey } from "astro:content";
import type { CollectionEntry } from "astro:content";

// TODO: 目前禁用，等待配置文件接入
const hashEnable = import.meta.env.HASH === "true";

/** posts的路由参数和内容条目 */
export type PostPath = {
  params: { post: string };
  props: { entry: CollectionEntry<"posts"> };
};

/** pages的路由参数和内容条目 */
export type PagePath = {
  params: { page: string };
  props: { entry: CollectionEntry<"pages"> };
};

/**
 * 检查string是否全部由 ASCII 字符组成
 *
 * @param str 待检查的string
 * @returns 只含 ASCII 字符时返回 `true`。
 */
function isAscii(str: string): boolean {
  return /^\p{ASCII}*$/u.test(str);
}

/**
 * 启用哈希时，非 ASCII 文件名使用固定长度的标识。
 *
 * @param filename 集合条目 ID 的最后一段。
 * @param enabled 是否为非 ASCII 文件名启用哈希。
 * @returns 原文件名，或 SHA-256 前 8 字节对应的 16 位十六进制字符串。
 */
async function hashFilename(filename: string, enabled: boolean): Promise<string> {
  if (!enabled || isAscii(filename)) {
    return Promise.resolve(filename);
  }
  return crypto.subtle.digest("SHA-256", new TextEncoder().encode(filename)).then((digest) => {
    // 缩短 URL，同一目录内仍有极低的哈希碰撞概率。
    const view = new DataView(digest);
    const folded =
      view.getBigUint64(0) ^ view.getBigUint64(8) ^ view.getBigUint64(16) ^ view.getBigUint64(24);
    return folded.toString(16).padStart(16, "0");
  });
}

/**
 * 按集合名读取条目，并保留该集合的条目类型。
 *
 * @param collection 在 `src/content.config.ts` 中定义的集合名。
 * @param showDraft 是否包含 `draft: true` 的条目。
 * @returns 符合草稿筛选条件的集合条目。
 */
export async function getCustomCollection<Name extends CollectionKey>(
  collection: Name,
  showDraft: boolean,
) {
  return (await getCollection(collection)).filter(
    (entry) => entry.data.draft !== true || showDraft,
  );
}

/**
 * 生成首页和文章详情页共用的路由数据。路由保留集合 ID 的目录部分。
 *
 * @param showDraft 是否包含草稿，默认排除。
 * @returns 每篇文章的路由参数和原始集合条目。
 */
export async function getAllPosts(showDraft: boolean = false): Promise<PostPath[]> {
  const postEntries = await getCustomCollection("posts", showDraft);
  return Promise.all(
    postEntries.map(async (entry) => {
      const lastSeparator = entry.id.lastIndexOf("/");
      const directory = entry.id.slice(0, lastSeparator + 1);
      const filename = entry.id.slice(lastSeparator + 1);
      // 只转换非 ASCII 文件名；保留目录，避免不同日期的文章共用路径。
      let slug = await hashFilename(filename, hashEnable);
      return {
        params: { post: `${directory}${slug}` },
        props: { entry },
      };
    }),
  );
}

/**
 * 独立页面只允许一级路径，手写的 slug 也不能包含目录。
 *
 * @param showDraft 是否包含草稿，默认排除。
 * @returns 每个独立页面的路由参数和原始集合条目。
 */
export async function getAllPages(showDraft: boolean = false): Promise<PagePath[]> {
  const pageEntries = await getCustomCollection("pages", showDraft);
  return pageEntries
    .filter(({ id }) => id && id !== "." && id !== ".." && !/[/\\]/u.test(id))
    .map((entry) => ({
      params: { page: entry.id },
      props: { entry },
    }));
}
