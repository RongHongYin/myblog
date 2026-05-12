import { Module } from "@nestjs/common";
import { AppController } from "./app.controller";
import { AuthModule } from "./auth/auth.module";
import { CategoriesModule } from "./categories/categories.module";
import { PrismaModule } from "./prisma/prisma.module";
import { PostsModule } from "./posts/posts.module";
import { TagsModule } from "./tags/tags.module";
import { SettingsModule } from "./settings/settings.module";
import { FriendLinksModule } from "./friend-links/friend-links.module";

@Module({
  imports: [
    PrismaModule,
    AuthModule,
    PostsModule,
    CategoriesModule,
    TagsModule,
    SettingsModule,
    FriendLinksModule
  ],
  controllers: [AppController]
})
export class AppModule {}
