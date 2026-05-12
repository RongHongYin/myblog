import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { CreateFriendLinkDto } from "./dto/create-friend-link.dto";
import { UpdateFriendLinkDto } from "./dto/update-friend-link.dto";

@Injectable()
export class FriendLinksService {
  constructor(private readonly prisma: PrismaService) {}

  findAllPublic() {
    return this.prisma.friendLink.findMany({
      orderBy: [{ weight: "desc" }, { id: "asc" }]
    });
  }

  create(body: CreateFriendLinkDto) {
    return this.prisma.friendLink.create({
      data: {
        siteName: body.siteName.trim(),
        siteUrl: body.siteUrl.trim(),
        summary: body.summary?.trim() ?? "",
        displayDomain: body.displayDomain.trim(),
        avatarUrl: body.avatarUrl?.trim() ?? "",
        weight: body.weight != null ? Math.max(1, body.weight) : 1
      }
    });
  }

  async update(id: number, body: UpdateFriendLinkDto) {
    await this.ensureExists(id);
    const data: Record<string, unknown> = {};
    if (body.siteName !== undefined) data.siteName = body.siteName.trim();
    if (body.siteUrl !== undefined) data.siteUrl = body.siteUrl.trim();
    if (body.summary !== undefined) data.summary = body.summary.trim();
    if (body.displayDomain !== undefined) data.displayDomain = body.displayDomain.trim();
    if (body.avatarUrl !== undefined) data.avatarUrl = body.avatarUrl.trim();
    if (body.weight !== undefined) data.weight = Math.max(1, body.weight);
    return this.prisma.friendLink.update({ where: { id }, data });
  }

  async remove(id: number) {
    await this.ensureExists(id);
    return this.prisma.friendLink.delete({ where: { id } });
  }

  private async ensureExists(id: number) {
    const row = await this.prisma.friendLink.findUnique({ where: { id } });
    if (!row) throw new NotFoundException("Friend link not found");
  }
}
