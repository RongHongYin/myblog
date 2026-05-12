import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { CreateTagDto } from "./dto/create-tag.dto";
import { UpdateTagDto } from "./dto/update-tag.dto";

@Injectable()
export class TagsService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.tag.findMany({
      orderBy: { createdAt: "desc" }
    });
  }

  /** 前台标签页：含已发布文章数量（按 PostTag → Post.status） */
  findAllWithPublishedCounts() {
    return this.prisma.tag.findMany({
      orderBy: { name: "asc" },
      include: {
        _count: {
          select: {
            posts: {
              where: { post: { status: "published" } }
            }
          }
        }
      }
    });
  }

  findBySlug(slug: string) {
    return this.prisma.tag.findUnique({
      where: { slug }
    });
  }

  create(body: CreateTagDto) {
    return this.prisma.tag.create({ data: body });
  }

  update(id: number, body: UpdateTagDto) {
    return this.prisma.tag.update({
      where: { id },
      data: body
    });
  }

  remove(id: number) {
    return this.prisma.tag.delete({ where: { id } });
  }
}
