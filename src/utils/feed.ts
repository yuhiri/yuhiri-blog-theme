import { getAllPosts } from "@utils/collector";
import { getShareImage } from "@utils/share-image";
import { getPostUrl, url } from "@utils/url";

export const atomNamespace = "http://www.w3.org/2005/Atom";
export const mediaNamespace = "http://search.yahoo.com/mrss/";

export async function getFeedPosts() {
  const posts = await getAllPosts();
  return posts.sort(
    (first, second) =>
      second.props.entry.data.date.getTime() - first.props.entry.data.date.getTime(),
  );
}

export async function getFeed(site: URL) {
  const base = new URL(url("/"), site);
  const posts = await getFeedPosts();
  const items = await Promise.all(
    posts.map(async ({ params, props: { entry } }) => {
      const { title, date, description, author, authorLink, category, tags, cover } = entry.data;
      const categories: string[] = [...(category ? [category] : []), ...(tags ?? [])];
      return {
        title: title.trim() || entry.id,
        link: new URL(getPostUrl(params.post), base).href,
        date,
        description: description ?? undefined,
        author,
        authorLink,
        categories: [...new Set(categories)],
        thumbnail: await getShareImage(cover, base),
      };
    }),
  );
  return { base, items };
}

export function escapeXml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export function feedResponse(xml: string, format: "rss" | "atom") {
  const feed = xml.replace(/[^\t\n\r\u0020-\uD7FF\uE000-\uFFFD\u{10000}-\u{10FFFF}]/gu, "");
  return new Response(feed, {
    headers: { "Content-Type": `application/${format}+xml; charset=utf-8` },
  });
}
