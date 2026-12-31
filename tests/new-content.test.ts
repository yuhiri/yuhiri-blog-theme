import { spawnSync } from "node:child_process";
import { cpSync, mkdtempSync, readFileSync, renameSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, test } from "vitest";

test("新建 MDX 草稿时避免与同名页面冲突", ({ onTestFinished }) => {
  const root = mkdtempSync(join(tmpdir(), "yuhiri-page-"));
  onTestFinished(() => rmSync(root, { recursive: true, force: true }));
  cpSync("scripts/new-content.js", join(root, "scripts/new-content.js"));
  cpSync("template", join(root, "template"), { recursive: true });
  const create = () =>
    spawnSync(process.execPath, ["scripts/new-content.js", "page", "Hello World"], {
      cwd: root,
      encoding: "utf8",
    });

  expect(create().status).toBe(0);
  const file = join(root, "content/pages/Hello-World.mdx");
  const source = readFileSync(file, "utf8");
  expect(source).toContain("title: Hello World");
  expect(source).toContain("draft: true");
  expect(source).toContain("prose: true");
  expect(source).toContain("\n# Hello World\n");
  expect(create().status).toBe(1);
  renameSync(file, join(root, "content/pages/Hello-World.md"));
  expect(create().stderr).toContain("Hello-World.md already exists");
});
