import type { ImageMetadata } from "astro";
import { getImage } from "astro:assets";

export async function getShareImage(
  cover: string | ImageMetadata | null | undefined,
  site?: URL,
): Promise<string | undefined> {
  if (!cover) return undefined;

  const imageSrc =
    typeof cover === "string" ? cover : (await getImage({ src: cover, format: "png" })).src;

  return URL.parse(imageSrc, site?.href)?.href;
}
