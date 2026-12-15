// @ts-check
import { defineConfig, fontProviders } from "astro/config";
import icon from "astro-icon";
import mdx from "@astrojs/mdx";

import { satteri } from "@astrojs/markdown-satteri";
import { satteriMark } from "@mirrordown/sat-mark";
import { satteriEmoji } from "satteri-emoji";
import { satteriKatex } from "satteri-katex";
import satteriCallouts from "satteri-callouts";
import expressiveCode from "astro-expressive-code";
import playformCompress from "@playform/compress";
import browserslistToEsbuild from "browserslist-to-esbuild";

import config from "YuhiriConfig";

const cssTarget = browserslistToEsbuild().filter((target) => !target.startsWith("node"));

// https://astro.build/config
export default defineConfig({
  site: config.site,
  output: "static",
  vite: {
    build: {
      cssTarget,
      cssMinify: "lightningcss",
    },
  },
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
  fonts: [
    {
      name: "LXGW WenKai",
      cssVariable: "--font-wenkai",
      provider: fontProviders.npm({ remote: false }),
      options: {
        package: "@callmebill/lxgw-wenkai-web",
        file: "lxgwwenkai-regular/result.css",
      },
    },
    {
      name: "LXGW WenKai",
      cssVariable: "--font-wenkai",
      provider: fontProviders.npm({ remote: false }),
      options: {
        package: "@callmebill/lxgw-wenkai-web",
        file: "lxgwwenkai-medium/result.css",
      },
    },
  ],
  markdown: {
    processor: satteri({
      features: { math: true },
      mdastPlugins: [satteriMark(), satteriEmoji({ shortcodes: ["github"] }), satteriKatex()],
      hastPlugins: [satteriCallouts({ theme: "github" })],
    }),
  },
  integrations: [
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
    playformCompress({
      CSS: false,
      Image: false,
      JavaScript: false,
      JSON: true,
      SVG: false,
      HTML: {
        "html-minifier-terser": {
          collapseWhitespace: true,
          removeComments: true,
          ignoreCustomComments: [],
          minifyCSS: false,
          collapseBooleanAttributes: true,
          removeAttributeQuotes: false,
          removeScriptTypeAttributes: true,
          removeStyleLinkTypeAttributes: true,
          sortAttributes: true,
          sortClassName: false,
        },
      },
    }),
  ],
});
