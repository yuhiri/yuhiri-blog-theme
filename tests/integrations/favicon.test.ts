import sharp from "sharp";
import { expect, test } from "vitest";
import { GET, getStaticPaths } from "../../src/integrations/favicon/route";

test("按图标尺寸生成四角透明的圆形 WebP", async () => {
  const paths = getStaticPaths();
  expect(paths.map(({ params }) => params.sizes)).toEqual([
    "16x16",
    "32x32",
    "48x48",
    "64x64",
    "256x256",
  ]);

  for (const { props } of paths) {
    const response = await GET({ props });
    const image = sharp(await response.arrayBuffer());
    const { size } = props;
    expect(response.headers.get("content-type")).toBe("image/webp");
    expect(await image.metadata()).toMatchObject({ format: "webp", width: size, height: size });

    const alpha = await image.extractChannel("alpha").raw().toBuffer();
    expect([alpha[0], alpha[size - 1], alpha.at(-size), alpha.at(-1)]).toEqual([0, 0, 0, 0]);
    const center = size / 2;
    expect(alpha[center * size + center]).toBe(255);
  }
});
