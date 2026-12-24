import type { APIContext } from "astro";
import { getSitemapUrl } from "@utils/url";

const rules = `User-agent: *
Content-Signal: search=yes,ai-input=yes,ai-train=no,use=reference
Allow: /

User-agent: __usage_ai-training
Disallow: /

User-agent: Amazonbot
User-agent: Applebot-Extended
User-agent: Bytespider
User-agent: CCBot
User-agent: Google-Extended
User-agent: GPTBot
User-agent: meta-externalagent
User-agent: MistralAI-Training
Disallow: /

User-agent: ClaudeBot
User-agent: Claude-Web
User-agent: Claude-User
User-agent: Claude-SearchBot
User-agent: Claude-Agent
User-agent: anthropic-ai
Content-Signal: search=no,ai-input=no,ai-train=no
Disallow: /
`;

/** 未配置 site 时，Astro 跳过站点地图生成，此时只输出爬虫规则。 */
export function GET({ site }: Pick<APIContext, "site">) {
  const sitemap = site ? `\nSitemap: ${new URL(getSitemapUrl(), site).href}\n` : "";
  return new Response(rules + sitemap, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
