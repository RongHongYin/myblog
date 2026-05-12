import { Body, Controller, Get, Patch, UseGuards } from "@nestjs/common";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { Roles } from "../auth/roles.decorator";
import { RolesGuard } from "../auth/roles.guard";
import { UpdateSiteSettingsDto } from "./dto/update-site-settings.dto";
import { SettingsService } from "./settings.service";

@Controller("settings")
export class SettingsController {
  constructor(private readonly settingsService: SettingsService) {}

  /** 前台 Nuxt：无需登录，用于动态主题与文案覆盖 */
  @Get("public")
  getPublic() {
    return this.settingsService.getPublicPayload();
  }

  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("admin")
  getAdmin() {
    return this.settingsService.getRaw();
  }

  @Patch()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("admin")
  patch(@Body() body: UpdateSiteSettingsDto) {
    return this.settingsService.update(body);
  }
}
