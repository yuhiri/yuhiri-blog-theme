import { Buffer } from "node:buffer";
import { runInNewContext } from "node:vm";
import { expect, test, vi } from "vitest";
import eggSource from "@assets/js/egg.js?raw";
import eggUrl from "@utils/egg-url";

test("彩蛋压缩并编码为 JavaScript 数据地址后保留原始控制台输出", () => {
  const [header, base64] = eggUrl.split(",");
  expect(header).toBe("data:text/javascript;charset=utf-8;base64");

  const script = Buffer.from(base64, "base64").toString("utf8");
  expect(script.length).toBeLessThan(eggSource.length);

  const original = vi.fn();
  const decoded = vi.fn();
  runInNewContext(eggSource, { console: { log: original } });
  runInNewContext(script, { console: { log: decoded } });

  expect(decoded).toHaveBeenCalledOnce();
  expect(decoded.mock.calls).toEqual(original.mock.calls);
});
