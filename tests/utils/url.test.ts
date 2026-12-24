import { expect, test, vi } from "vitest";
import { getPostUrl, getRssUrl, url } from "@utils/url";

test("子目录部署时，站内页面、文章和 RSS 共用部署路径", ({ onTestFinished }) => {
  vi.stubEnv("BASE_URL", "/blog/");
  onTestFinished(() => {
    vi.unstubAllEnvs();
  });

  expect(url("/archive/")).toBe("/blog/archive/");
  expect(getPostUrl("2026/12/09/hello world")).toBe("/blog/posts/2026/12/09/hello%20world/");
  expect(getRssUrl()).toBe("/blog/rss.xml");
});
