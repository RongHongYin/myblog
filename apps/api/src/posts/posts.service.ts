import { Injectable, NotFoundException } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { AdminPostsQueryDto } from "./dto/admin-posts-query.dto";
import { CreatePostDto } from "./dto/create-post.dto";
import { UpdatePostDto } from "./dto/update-post.dto";
import { slugBaseFromTitle } from "./slug.util";

const postInclude = {
  category: true,
  tags: {
    include: {
      tag: true
    }
  }
} satisfies Prisma.PostInclude;

@Injectable()
export class PostsService {
  constructor(private readonly prisma: PrismaService) {}

  /** 保证 slug 唯一；excludePostId 用于更新时忽略当前行 */
  private async allocateUniqueSlug(base: string, excludePostId?: number): Promise<string> {
    let candidate = base || "post";
    let n = 0;
    for (;;) {
      const clash = await this.prisma.post.findFirst({
        where: {
          slug: candidate,
          ...(excludePostId != null ? { NOT: { id: excludePostId } } : {})
        },
        select: { id: true }
      });
      if (!clash) {
        return candidate;
      }
      n += 1;
      candidate = `${base}-${n}`;
    }
  }

  private async slugFromTitleOrInput(title: string, inputSlug?: string, excludePostId?: number): Promise<string> {
    const trimmed = inputSlug?.trim();
    const base = trimmed || slugBaseFromTitle(title);
    return this.allocateUniqueSlug(base, excludePostId);
  }

  async findAllForAdmin(query: AdminPostsQueryDto) {
    const page = query.page ?? 1;
    const pageSize = query.pageSize ?? 10;

    const where: Prisma.PostWhereInput = {
      ...(query.status ? { status: query.status } : {}),
      ...(query.keyword
        ? {
            OR: [
              { title: { contains: query.keyword, mode: "insensitive" } },
              { slug: { contains: query.keyword, mode: "insensitive" } }
            ]
          }
        : {})
    };

    const [items, total] = await Promise.all([
      this.prisma.post.findMany({
        where,
        include: postInclude,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * pageSize,
        take: pageSize
      }),
      this.prisma.post.count({ where })
    ]);

    return {
      items,
      total,
      page,
      pageSize
    };
  }

  findPublished() {
    return this.prisma.post.findMany({
      include: postInclude,
      where: { status: "published" },
      orderBy: { createdAt: "desc" }
    });
  }

  findPublishedByCategorySlug(categorySlug: string) {
    return this.prisma.post.findMany({
      where: {
        status: "published",
        category: { slug: categorySlug }
      },
      include: postInclude,
      orderBy: { createdAt: "desc" }
    });
  }

  findPublishedByTagSlug(tagSlug: string) {
    return this.prisma.post.findMany({
      where: {
        status: "published",
        tags: { some: { tag: { slug: tagSlug } } }
      },
      include: postInclude,
      orderBy: { createdAt: "desc" }
    });
  }

  /** 前台站内搜索：标题 / slug / 摘要 / 正文，最多 50 条 */
  searchPublished(raw: string) {
    const q = raw.trim().slice(0, 120);
    if (!q) {
      return [];
    }
    const mode = "insensitive" as const;
    return this.prisma.post.findMany({
      where: {
        status: "published",
        OR: [
          { title: { contains: q, mode } },
          { slug: { contains: q, mode } },
          { summary: { contains: q, mode } },
          { content: { contains: q, mode } }
        ]
      },
      include: postInclude,
      orderBy: { createdAt: "desc" },
      take: 50
    });
  }

  findById(id: number) {
    return this.prisma.post.findUnique({
      where: { id },
      include: postInclude
    });
  }

  findPublishedBySlug(slug: string) {
    return this.prisma.post.findFirst({
      where: {
        slug,
        status: "published"
      },
      include: postInclude
    });
  }

  async create(payload: CreatePostDto) {
    const slug = await this.slugFromTitleOrInput(payload.title, payload.slug);
    return this.prisma.post.create({
      data: {
        title: payload.title,
        slug,
        summary: payload.summary,
        content: payload.content,
        status: payload.status ?? "draft",
        publishedAt: payload.publishedAt ? new Date(payload.publishedAt) : null,
        pinnedWeight: payload.pinnedWeight ?? null,
        categoryId: payload.categoryId ?? null,
        tags: {
          create: (payload.tagIds ?? []).map((tagId) => ({
            tag: { connect: { id: tagId } }
          }))
        }
      },
      include: postInclude
    });
  }

  async update(id: number, payload: UpdatePostDto) {
    const existing = await this.prisma.post.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException();
    }

    const title = payload.title ?? existing.title;
    let slug = existing.slug;
    if (payload.slug !== undefined) {
      const trimmed = payload.slug.trim();
      slug = trimmed
        ? await this.allocateUniqueSlug(trimmed, id)
        : await this.slugFromTitleOrInput(title, undefined, id);
    }

    const tagOps = payload.tagIds
      ? {
          deleteMany: {},
          create: payload.tagIds.map((tagId) => ({
            tag: { connect: { id: tagId } }
          }))
        }
      : undefined;

    return this.prisma.post.update({
      where: { id },
      data: {
        title: payload.title,
        slug,
        summary: payload.summary,
        content: payload.content,
        status: payload.status,
        publishedAt: payload.publishedAt ? new Date(payload.publishedAt) : undefined,
        ...(payload.pinnedWeight !== undefined ? { pinnedWeight: payload.pinnedWeight } : {}),
        categoryId: payload.categoryId,
        tags: tagOps
      },
      include: postInclude
    });
  }

  remove(id: number) {
    return this.prisma.post.delete({ where: { id } });
  }
}
