import { getCollection } from "astro:content";
import type { CollectionKey } from "astro:content";

// TODO: 目前禁用，等待配置文件接入
const hashEnable = import.meta.env.HASH === "true";

function isAscii(str: string): boolean {
  return /^\p{ASCII}*$/u.test(str);
}

async function hashFilename(filename: string, enabled: boolean): Promise<string> {
  if (!enabled || isAscii(filename)) {
    return Promise.resolve(filename);
  }
  return crypto.subtle.digest("SHA-256", new TextEncoder().encode(filename)).then((digest) => {
    // 取前 8 字节缩短 URL，同一目录内仍有极低的哈希碰撞概率。
    return Array.from(new Uint8Array(digest).subarray(0, 8), (byte) =>
      byte.toString(16).padStart(2, "0"),
    ).join("");
  });
}

export async function getStaticPaths(
  collection: CollectionKey,
  showDraft: boolean = false,
): Promise<{ params: { post: string }; props: { entry: any } }[]> {
  const postEntries = (await getCollection(collection)).filter(
    (entry) => entry.data.draft !== true || showDraft,
  );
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
