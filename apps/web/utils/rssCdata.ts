/** CDATA 内嵌 HTML 段落时的纯文本转义（勿用 XML 属性转义混用） */
export function escapeHtmlText(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** RSS/CDATA 中禁止字面量 `]]>`，需拆开展示 */
export function escapeForCdata(html: string): string {
  return html.replace(/]]>/g, "]]]]><![CDATA[>");
}
