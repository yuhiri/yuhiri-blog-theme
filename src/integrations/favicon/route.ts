import { Buffer } from "node:buffer";
import { fileURLToPath } from "node:url";
import { publicDir } from "astro:config/server";
import sharp from "sharp";
import { favicons } from "./index";

const source = fileURLToPath(new URL("favicon.png", publicDir));

export function getStaticPaths() {
  return favicons.map(({ size, sizes }) => ({ params: { sizes }, props: { size } }));
}

export async function GET({ props }: { props: { size: number } }) {
  const { size } = props;
  const circle = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 2 2"><circle cx="1" cy="1" r="1"/></svg>`,
  );
  const image = await sharp(source)
    .resize(size, size)
    .composite([{ input: circle, blend: "dest-in" }])
    .webp({ lossless: true })
    .toBuffer();

  return new Response(image, { headers: { "Content-Type": "image/webp" } });
}
