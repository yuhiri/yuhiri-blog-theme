/** 给未带部署前缀的站内路径补上 BASE_URL，保留页面或文件原有的结尾。 */
export function url(path: string): string {
  return import.meta.env.BASE_URL + path.replace(/^\/+/, "");
}

/** 接收原始 params.post，按 Astro 静态构建的顺序先转义 ? 和 #，再编码完整路径。 */
export function getPostUrl(post: string): string {
  const slug = post.normalize().replaceAll("?", "%3F").replaceAll("#", "%23");
  return url(encodeURI(`posts/${slug}/`));
}

/** 页脚、订阅发现和 RSS 自引用共用同一个文件路径。 */
export function getRssUrl(): string {
  return url("rss.xml");
}
