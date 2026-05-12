import hljs from "highlight.js/lib/common";
import { marked } from "marked";
import type { Tokens } from "marked";

let configured = false;

function ensureMarked() {
  if (configured) return;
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
  configured = true;
}

/** 后台预览用（可信用户内容，不经 DOMPurify） */
export function renderMarkdownPreview(markdown: string): string {
  ensureMarked();
  try {
    return marked.parse(markdown || "", { async: false }) as string;
  } catch {
    return "<p>预览解析失败。</p>";
  }
}
