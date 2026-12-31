import type { Configuration } from "./src/types/config";

const config = {
  // 站点标题
  title: "Yuhiri",
  // 站点描述
  description: "Yuhiri 的个人博客",
  // 站点地址 带http/https协议头或者显式声明undefined
  site: "https://yuhiri.me/",
  rss: { previewLimit: 6 },
  navigators: [
    { label: "首页", href: "/", icon: "mdi:home" },
    {
      label: "归档",
      href: "/archive/",
      icon: "mdi:folder",
      children: [
        { label: "分类", href: "/categories/", icon: "mdi:format-list-bulleted" },
        { label: "标签", href: "/tags/", icon: "mdi:tag" },
      ],
    },
    { label: "留言板", href: "/comment/", icon: "mdi:chat" },
    { label: "友链", href: "/", icon: "mdi:link" },
    { label: "关于", href: "/", icon: "mdi:account" },
  ],
} satisfies Configuration;

export default config;
