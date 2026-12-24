import { expect, test } from "vitest";
import { GET } from "@pages/robots.txt";

test("robots.txt 使用站点的绝对索引地址，保留搜索、训练和 Anthropic 规则", async () => {
  const response = GET({ site: new URL("https://example.com/") });
  const text = await response.text();

  expect(text).toContain("Sitemap: https://example.com/sitemap-index.xml");
  expect(text).toContain("Content-Signal: search=yes,ai-input=yes,ai-train=no,use=reference");
  expect(text).toContain("User-agent: __usage_ai-training\nDisallow: /");
  expect(text).toContain(
    "User-agent: anthropic-ai\nContent-Signal: search=no,ai-input=no,ai-train=no\nDisallow: /",
  );
});

test("没有配置站点地址时，保留爬虫规则并省略站点地图", async () => {
  const text = await GET({ site: undefined }).text();
  expect(text).toContain("User-agent: *");
  expect(text).not.toContain("Sitemap:");
});
