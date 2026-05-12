import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, UseGuards } from "@nestjs/common";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { Roles } from "../auth/roles.decorator";
import { RolesGuard } from "../auth/roles.guard";
import { CreateFriendLinkDto } from "./dto/create-friend-link.dto";
import { UpdateFriendLinkDto } from "./dto/update-friend-link.dto";
import { FriendLinksService } from "./friend-links.service";

@Controller("friend-links")
export class FriendLinksController {
  constructor(private readonly friendLinksService: FriendLinksService) {}

  @Get()
  findAll() {
    return this.friendLinksService.findAllPublic();
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("admin", "editor")
  create(@Body() body: CreateFriendLinkDto) {
    return this.friendLinksService.create(body);
  }

  @Patch(":id")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("admin", "editor")
  update(@Param("id", ParseIntPipe) id: number, @Body() body: UpdateFriendLinkDto) {
    return this.friendLinksService.update(id, body);
  }

  @Delete(":id")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("admin")
  remove(@Param("id", ParseIntPipe) id: number) {
    return this.friendLinksService.remove(id);
  }
}
