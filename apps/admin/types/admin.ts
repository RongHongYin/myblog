export type AdminUser = { id: number; email: string; role: string };

export type PostItem = {
  id: number;
  title: string;
  slug: string;
  status: string;
  createdAt: string;
  category?: { id: number; name: string } | null;
  tags?: Array<{ tag: { id: number; name: string } }>;
};

export type AdminPostsResponse = {
  items: PostItem[];
  total: number;
  page: number;
  pageSize: number;
};

export type CategoryItem = { id: number; name: string; slug: string };
export type TagItem = { id: number; name: string; slug: string };

export type FriendLinkItem = {
  id: number;
  siteName: string;
  siteUrl: string;
  summary: string;
  displayDomain: string;
  avatarUrl: string;
  weight: number;
};
