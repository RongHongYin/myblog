import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { CreateCategoryDto } from "./dto/create-category.dto";
import { UpdateCategoryDto } from "./dto/update-category.dto";

@Injectable()
export class CategoriesService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.category.findMany({
      orderBy: { createdAt: "desc" }
    });
  }

  /** 前台：含已发布文章数量 */
  findAllWithPublishedCounts() {
    return this.prisma.category.findMany({
      orderBy: { name: "asc" },
      include: {
        _count: {
          select: {
            posts: {
              where: { status: "published" }
            }
          }
        }
      }
    });
  }

  findBySlug(slug: string) {
    return this.prisma.category.findUnique({
      where: { slug }
    });
  }

  create(body: CreateCategoryDto) {
    return this.prisma.category.create({ data: body });
  }

  update(id: number, body: UpdateCategoryDto) {
    return this.prisma.category.update({
      where: { id },
      data: body
    });
  }

  remove(id: number) {
    return this.prisma.category.delete({ where: { id } });
  }
}
