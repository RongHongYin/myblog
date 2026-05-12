import DOMPurify from "isomorphic-dompurify";
import hljs from "highlight.js/lib/common";
import { marked } from "marked";
import type { Tokens } from "marked";

marked.use({
  gfm: true,
  breaks: true,
  renderer: {
    code({ text, lang }: Tokens.Code) {
      const langKey = (lang || "").trim().toLowerCase();
      let highlighted: string;
      if (langKey && hljs.getLanguage(langKey)) {
        try {
          highlighted = hljs.highlight(text, { language: langKey }).value;
        } catch {
          highlighted = hljs.highlightAuto(text).value;
        }
      } else {
        highlighted = hljs.highlightAuto(text).value;
      }
      const cls = langKey && hljs.getLanguage(langKey) ? langKey : "plaintext";
      return `<pre><code class="hljs language-${cls}">${highlighted}</code></pre>`;
    }
  }
});

/** 将 Markdown 转为可安全用于 v-html 的 HTML（清洗 XSS；代码块由 highlight.js 着色） */
export function renderMarkdownToHtml(markdown: string): string {
  const raw = marked.parse(markdown || "", { async: false }) as string;
  return DOMPurify.sanitize(raw);
}
