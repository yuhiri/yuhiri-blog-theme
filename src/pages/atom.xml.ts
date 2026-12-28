import type { APIContext } from "astro";
import config from "YuhiriConfig";
import { atomNamespace, escapeXml, feedResponse, getFeed, mediaNamespace } from "@utils/feed";
import { getAtomUrl } from "@utils/url";

export async function GET({ site, url: requestUrl }: Pick<APIContext, "site" | "url">) {
  const { base, items } = await getFeed(site ?? requestUrl);
  const feedUrl = new URL(getAtomUrl(), base);
  const updated = items[0]?.date ?? new Date();
  const entries = items.map((item) => {
    const link = escapeXml(item.link);
    const published = item.date.toISOString();
    const authorUri = item.authorLink ? `<uri>${escapeXml(item.authorLink)}</uri>` : "";
    return [
      "<entry>",
      `<id>${link}</id>`,
      `<title>${escapeXml(item.title)}</title>`,
      `<link rel="alternate" href="${link}" />`,
      `<published>${published}</published>`,
      `<updated>${published}</updated>`,
      item.author && `<author><name>${escapeXml(item.author)}</name>${authorUri}</author>`,
      item.description && `<summary>${escapeXml(item.description)}</summary>`,
      ...item.categories.map((term) => `<category term="${escapeXml(term)}" />`),
      item.thumbnail && `<media:thumbnail url="${escapeXml(item.thumbnail)}" />`,
      "</entry>",
    ].join("");
  });

  const title = escapeXml(config.title);
  const home = escapeXml(base.href);
  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    `<feed xmlns="${atomNamespace}" xmlns:media="${mediaNamespace}" xml:lang="zh">`,
    `<id>${home}</id>`,
    `<title>${title}</title>`,
    `<subtitle>${escapeXml(config.description)}</subtitle>`,
    `<author><name>${title}</name></author>`,
    `<link rel="alternate" href="${home}" />`,
    `<link rel="self" type="application/atom+xml" href="${escapeXml(feedUrl.href)}" />`,
    `<updated>${updated.toISOString()}</updated>`,
    ...entries,
    "</feed>",
  ].join("");
  return feedResponse(xml, "atom");
}
