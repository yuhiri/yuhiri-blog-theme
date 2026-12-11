import type { Configuration } from "./src/types/config";

const config = {
  // 站点标题
  title: "Yuhiri",
  // 站点描述
  description: "Yuhiri 的个人博客",
  // 站点地址 带http/https协议头或者显式声明undefined
  site: "https://yuhiri.me/",
} satisfies Configuration;

export default config;
