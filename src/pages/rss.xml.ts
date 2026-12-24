import { getRssString } from "@astrojs/rss";
import type { APIContext } from "astro";
import config from "YuhiriConfig";
import { getAllPosts } from "@utils/collector";
import { getShareImage } from "@utils/share-image";

// customData 接受 XML 片段，作者名和 URL 要在插入前转义。
function escapeXml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

/** 复用文章页的公开路由，确保订阅链接与静态页面一致。 */
export async function GET({ site, url }: Pick<APIContext, "site" | "url">) {
  const base = site ?? new URL("/", url);
  const feedUrl = new URL("/rss.xml", base);
  const posts = await getAllPosts();
  const items = await Promise.all(
    posts.map(async ({ params, props }) => {
      const { title, date, description, author, category, tags, cover } = props.entry.data;
      const thumbnail = await getShareImage(cover, base);
      const categories: string[] = [...(category ? [category] : []), ...(tags ?? [])];
      // Astro 先转义路由参数中的 ? 和 #，再对静态输出路径编码。
      const slug = params.post.normalize().replaceAll("?", "%3F").replaceAll("#", "%23");

      return {
        title: title.trim() || props.entry.id,
        link: encodeURI(`/posts/${slug}/`),
        pubDate: date,
        description: description ?? undefined,
        categories: [...new Set(categories)],
        customData: [
          author && `<dc:creator>${escapeXml(author)}</dc:creator>`,
          thumbnail && `<media:thumbnail url="${escapeXml(thumbnail)}" />`,
        ].join(""),
      };
    }),
  );

  const xml = await getRssString({
    title: config.title,
    description: config.description,
    site: base,
    xmlns: {
      atom: "http://www.w3.org/2005/Atom",
      dc: "http://purl.org/dc/elements/1.1/",
      media: "http://search.yahoo.com/mrss/",
    },
    customData: `<language>zh</language><atom:link href="${escapeXml(feedUrl.href)}" rel="self" type="application/rss+xml" />`,
    items: items.sort((first, second) => second.pubDate.getTime() - first.pubDate.getTime()),
  });

  // XML 1.0 禁止部分控制字符，单篇文章中的异常字符会导致整份订阅解析失败。
  const feed = xml.replace(/[^\t\n\r\u0020-\uD7FF\uE000-\uFFFD\u{10000}-\u{10FFFF}]/gu, "");
  return new Response(feed, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
