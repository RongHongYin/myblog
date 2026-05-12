export type PublicCategory = { id: number; name: string; slug: string };

export type PublicTag = { id: number; name: string; slug: string };

/** 文章列表条目；置顶文章含 `pinnedWeight`，前台列表区会与非置顶拆分展示 */
export type PublicPinnedPost = {
  id: number;
  title: string;
  slug: string;
  pinnedWeight: number;
};

export type PublicPostListItem = {
  id: number;
  title: string;
  slug: string;
  /** 置顶权重：有值表示在「文章」页置顶区展示，越大越靠前（列表仍包含该文章） */
  pinnedWeight?: number | null;
  summary?: string | null;
  /** `GET /posts` 实际含正文，列表卡片可不使用 */
  content?: string;
  createdAt: string;
  publishedAt?: string | null;
  category?: PublicCategory | null;
  tags?: Array<{ tag: PublicTag }>;
};
