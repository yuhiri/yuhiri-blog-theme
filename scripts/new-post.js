import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// 使用本机日历日期，避免 UTC 换日导致文章日期与本地日期不同。
function getDate() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

const args = process.argv.slice(2);
if (args[0] === "--") {
  args.shift();
}

if (args.length !== 1 || !args[0].trim()) {
  console.error("Error: Provide one filename\nUsage: pnpm new-post <filename>");
  process.exit(1);
}

// 当前 Astro 项目只注册了 Markdown 内容类型。
if (/\.mdx$/i.test(args[0])) {
  console.error("Error: MDX is not enabled. Use a .md filename");
  process.exit(1);
}

const date = getDate();
const inputPath = `${args[0].replace(/\.md$/i, "")}.md`;
const directory = path.dirname(inputPath);
const postDirectory = directory === "." ? path.join(...date.split("-")) : directory;
const fileName = path.basename(inputPath).replace(/\s+/g, "-");
const targetDir = fileURLToPath(new URL("../content/posts/", import.meta.url));
const fullPath = path.resolve(targetDir, postDirectory, fileName);
const relativePath = path.relative(targetDir, fullPath);

// 允许文章子目录，但不允许文件名通过绝对路径或上级目录跳出文章目录。
if (
  !relativePath ||
  relativePath === ".." ||
  relativePath.startsWith(`..${path.sep}`) ||
  path.isAbsolute(relativePath)
) {
  console.error("Error: Filename must stay inside content/posts");
  process.exit(1);
}

// 文章集合跳过隐藏文件和目录，避免生成无法加载的草稿。
if (relativePath.split(path.sep).some((segment) => segment.startsWith("."))) {
  console.error("Error: Filename and directory names must not start with a dot");
  process.exit(1);
}

const content = `---
title: ${JSON.stringify(args[0])}
author: 
date: ${date}
description: 
category: 
tags:
draft: true
---
`;

try {
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  // 独占创建可在写入时阻止覆盖，避免先检查再写入之间的竞态。
  fs.writeFileSync(fullPath, content, { encoding: "utf8", flag: "wx" });
} catch (error) {
  console.error(
    error.code === "EEXIST" ? `Error: File ${fullPath} already exists` : `Error: ${error.message}`,
  );
  process.exit(1);
}

console.log(`Post ${fullPath} created`);
