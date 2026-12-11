import { Buffer } from "node:buffer";
import { minify } from "terser";
import eggSource from "@assets/js/egg.js?raw";

const { code } = await minify(eggSource, {
  mangle: { toplevel: true },
});
const base64 = Buffer.from(code ?? eggSource, "utf8").toString("base64");

export default `data:text/javascript;charset=utf-8;base64,${base64}`;
