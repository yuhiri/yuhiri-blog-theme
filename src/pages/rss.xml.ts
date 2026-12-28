import { getRssString } from "@astrojs/rss";
import type { APIContext } from "astro";
import config from "YuhiriConfig";
import { atomNamespace, escapeXml, feedResponse, getFeed, mediaNamespace } from "@utils/feed";
import { getRssUrl } from "@utils/url";

/** 复用文章页的公开路由，确保订阅链接与静态页面一致。 */
export async function GET({ site, url: requestUrl }: Pick<APIContext, "site" | "url">) {
  const { base, items } = await getFeed(site ?? requestUrl);
  const feedUrl = new URL(getRssUrl(), base);

  const xml = await getRssString({
    title: config.title,
    description: config.description,
    site: base,
    xmlns: {
      atom: atomNamespace,
      dc: "http://purl.org/dc/elements/1.1/",
      media: mediaNamespace,
    },
    customData: `<language>zh</language><atom:link href="${escapeXml(feedUrl.href)}" rel="self" type="application/rss+xml" />`,
    items: items.map((item) => ({
      title: item.title,
      link: item.link,
      pubDate: item.date,
      description: item.description,
      categories: item.categories,
      customData: [
        item.author && `<dc:creator>${escapeXml(item.author)}</dc:creator>`,
        item.thumbnail && `<media:thumbnail url="${escapeXml(item.thumbnail)}" />`,
      ].join(""),
    })),
  });

  return feedResponse(xml, "rss");
}
