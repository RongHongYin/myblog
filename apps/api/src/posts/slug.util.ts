import { createHash } from "node:crypto";

/** 将标题转为 URL 片段：优先 ASCII；纯中文等无法拉丁化时用短哈希，保证非空且稳定 */
export function slugBaseFromTitle(title: string): string {
  const t = title.trim();
  if (!t) {
    return "post";
  }
  const ascii = t
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
  if (ascii.length > 0) {
    return ascii;
  }
  return "p-" + createHash("sha256").update(t).digest("hex").slice(0, 12);
}
