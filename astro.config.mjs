// @ts-check
import { defineConfig } from "astro/config";
import icon from "astro-icon";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";

import { satteri } from "@astrojs/markdown-satteri";
import { satteriMark } from "@mirrordown/sat-mark";
import { satteriEmoji } from "satteri-emoji";
import { satteriKatex } from "satteri-katex";
import satteriCallouts from "satteri-callouts";
import expressiveCode from "astro-expressive-code";
import playformCompress from "@playform/compress";
import browserslistToEsbuild from "browserslist-to-esbuild";

import favicon from "./src/integrations/favicon/index.ts";
import fontShaker from "./src/integrations/font-shaker/index.ts";
import config from "YuhiriConfig";

const cssTarget = browserslistToEsbuild().filter((target) => !target.startsWith("node"));

// https://astro.build/config
export default defineConfig({
  site: config.site,
  output: "static",
  build: {
    // 默认就是 'directory'，会生成 /about/index.html，服务器通常会自动隐藏 index.html
    format: "directory",
    assets: "assets",
  },
  image: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.jsdelivr.net",
      },
      {
        protocol: "https",
        hostname: "raw.githubusercontent.com",
      },
    ],
  },
  // 可选：控制 URL 末尾是否带斜杠 ('always' | 'never' | 'ignore')
  trailingSlash: "always",
  prefetch: true,
  markdown: {
    processor: satteri({
      features: { math: true },
      mdastPlugins: [satteriMark(), satteriEmoji({ shortcodes: ["github"] }), satteriKatex()],
      hastPlugins: [satteriCallouts({ theme: "github" })],
    }),
  },
  integrations: [
    favicon,
    icon({
      iconDir: "src/assets/icons",
      svgoOptions: {
        multipass: true,
        plugins: [
          {
            name: "preset-default",
            params: {
              overrides: {
                inlineStyles: {
                  onlyMatchedOnce: false,
                },
              },
            },
          },
        ],
      },
    }),
    expressiveCode({ themes: ["dracula", "dracula-soft"] }),
    mdx(),
    sitemap(),
    playformCompress({
      CSS: false,
      Image: false,
      JavaScript: false,
      JSON: true,
      HTML: {
        "html-minifier-terser": {
          collapseWhitespace: true,
          removeComments: true,
          ignoreCustomComments: [],
          collapseBooleanAttributes: true,
          removeAttributeQuotes: false,
          removeScriptTypeAttributes: true,
          removeStyleLinkTypeAttributes: true,
          sortAttributes: true,
          sortClassName: false,
        },
      },
    }),
    fontShaker(),
  ],
  vite: {
    build: {
      cssTarget,
      cssMinify: "lightningcss",
    },
  },
});
