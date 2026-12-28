import { expect, test, vi } from "vitest";
import { getAtomUrl, getPostUrl, getRssUrl, getSitemapUrl, url } from "@utils/url";

test("子目录部署时，页面、文章、订阅源和站点地图共用部署路径", ({ onTestFinished }) => {
  vi.stubEnv("BASE_URL", "/blog/");
  onTestFinished(() => {
    vi.unstubAllEnvs();
  });

  expect(url("/archive/")).toBe("/blog/archive/");
  expect(getPostUrl("2026/12/09/hello world")).toBe("/blog/posts/2026/12/09/hello%20world/");
  expect(getRssUrl()).toBe("/blog/rss.xml");
  expect(getAtomUrl()).toBe("/blog/atom.xml");
  expect(getSitemapUrl()).toBe("/blog/sitemap-index.xml");
});
