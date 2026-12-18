import type { AstroIntegration } from "astro";

const pattern = "/favicon-[sizes].webp";

export const favicons = [16, 32, 48, 64, 256].map((size) => {
  const sizes = `${size}x${size}`;
  return { size, sizes, href: pattern.replace("[sizes]", sizes) };
});

export default {
  name: "yuhiri-favicon",
  hooks: {
    "astro:config:setup"({ injectRoute }) {
      injectRoute({
        pattern,
        entrypoint: new URL("./route.ts", import.meta.url),
        prerender: true,
      });
    },
  },
} satisfies AstroIntegration;
