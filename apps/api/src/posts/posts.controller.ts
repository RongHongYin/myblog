import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Query, UseGuards } from "@nestjs/common";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { Roles } from "../auth/roles.decorator";
import { RolesGuard } from "../auth/roles.guard";
import { AdminPostsQueryDto } from "./dto/admin-posts-query.dto";
import { PostsService } from "./posts.service";
import { CreatePostDto } from "./dto/create-post.dto";
import { UpdatePostDto } from "./dto/update-post.dto";

@Controller("posts")
export class PostsController {
  constructor(private readonly postsService: PostsService) {}

  @Get()
  findPublished() {
    return this.postsService.findPublished();
  }

  @Get("admin")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("admin", "editor")
  findAllForAdmin(@Query() query: AdminPostsQueryDto) {
    return this.postsService.findAllForAdmin(query);
  }

  /** 必须在 `by-tag/:slug` 之前注册，否则 `/posts/search` 会被当成标签 slug `search` */
  @Get("search")
  searchPublished(@Query("q") q?: string) {
    return this.postsService.searchPublished(q ?? "");
  }

  @Get("by-category/:slug")
  findPublishedByCategory(@Param("slug") slug: string) {
    return this.postsService.findPublishedByCategorySlug(slug);
  }

  @Get("by-tag/:slug")
  findPublishedByTag(@Param("slug") slug: string) {
    return this.postsService.findPublishedByTagSlug(slug);
  }

  @Get("slug/:slug")
  findPublishedBySlug(@Param("slug") slug: string) {
    return this.postsService.findPublishedBySlug(slug);
  }

  @Get(":id")
  findById(@Param("id", ParseIntPipe) id: number) {
    return this.postsService.findById(id);
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("admin", "editor")
  create(@Body() body: CreatePostDto) {
    return this.postsService.create(body);
  }

  @Patch(":id")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("admin", "editor")
  update(@Param("id", ParseIntPipe) id: number, @Body() body: UpdatePostDto) {
    return this.postsService.update(id, body);
  }

  @Delete(":id")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("admin")
  remove(@Param("id", ParseIntPipe) id: number) {
    return this.postsService.remove(id);
  }
}
