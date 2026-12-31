import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { styleText } from "node:util";

const [first, second] = process.argv.slice(2);
const type = first === "page" && second !== undefined ? "page" : "post";
const title = type === "page" ? second : first;
if (!title?.trim()) {
  console.error('Usage: pnpm new "<title>"\n       pnpm new page "<title>"');
  process.exit(1);
}

const today = new Date();
const year = today.getFullYear();
const month = String(today.getMonth() + 1).padStart(2, "0");
const day = String(today.getDate()).padStart(2, "0");
const date = `${year}-${month}-${day}`;

const extension = type === "page" ? "mdx" : "md";
const template = readFileSync(new URL(`../template/${type}.${extension}`, import.meta.url), "utf8");
const content = template.replaceAll("{ date }", date).replaceAll("{ title }", () => title);

const folder = type === "page" ? "pages" : `posts/${year}/${month}/${day}`;
const directory = new URL(`../content/${folder}/`, import.meta.url);
const baseName = title
  .trim()
  .replace(/\.mdx?$/i, "")
  .trimEnd()
  .replace(/\s+/g, "-");
const fileName = `${baseName}.${extension}`;

function reportDuplicate(name) {
  const message = `Error: File content/${folder}/${name} already exists`;
  console.error(styleText("red", message, { stream: process.stderr }));
  process.exit(1);
}

if (type === "page" && existsSync(new URL(`${encodeURIComponent(baseName)}.md`, directory))) {
  reportDuplicate(`${baseName}.md`);
}

mkdirSync(directory, { recursive: true });
try {
  writeFileSync(new URL(encodeURIComponent(fileName), directory), content, { flag: "wx" });
} catch (error) {
  if (error.code !== "EEXIST") {
    throw error;
  }
  reportDuplicate(fileName);
}
console.log(`Created content/${folder}/${fileName}`);
