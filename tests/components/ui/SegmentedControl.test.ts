import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { expect, test } from "vitest";
import SegmentedControl from "@components/ui/SegmentedControl.astro";

test.each([
  [undefined, "list"],
  ["grid", "grid"],
])("分段选择器的默认值为 %s 时只选中 %s", async (defaultValue, selected) => {
  const container = await AstroContainer.create();
  const html = await container.renderToString(SegmentedControl, {
    props: {
      name: "view",
      label: "显示方式",
      options: [
        { value: "list", label: "列表" },
        { value: "grid", label: "网格" },
      ],
      defaultValue,
    },
  });

  expect(html).toContain('aria-label="显示方式"');
  const radios = html.match(/<input\b[^>]*type="radio"[^>]*>/g) ?? [];
  expect(radios).toHaveLength(2);
  expect(radios.every((radio) => radio.includes('name="view"'))).toBe(true);
  expect(radios.filter((radio) => radio.includes("checked"))).toEqual([
    expect.stringContaining(`value="${selected}"`),
  ]);
});
