// @ts-check
import { defineConfig } from "astro/config";

// https://astro.build/config
export default defineConfig({
	output: "static",
	build: {
		// 默认就是 'directory'，会生成 /about/index.html，服务器通常会自动隐藏 index.html
		format: "directory",
	},
	// 可选：控制 URL 末尾是否带斜杠 ('always' | 'never' | 'ignore')
	trailingSlash: "always",
});
