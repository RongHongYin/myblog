import { Body, Controller, Post, Req, UseGuards } from "@nestjs/common";
import { AuthService } from "./auth.service";
import { JwtAuthGuard } from "./jwt-auth.guard";
import { Roles } from "./roles.decorator";
import { RolesGuard } from "./roles.guard";
import { CreateEditorDto } from "./dto/create-editor.dto";
import { LoginDto } from "./dto/login.dto";
import { RegisterAdminDto } from "./dto/register-admin.dto";

@Controller("auth")
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post("register-first-admin")
  registerFirstAdmin(@Body() body: RegisterAdminDto) {
    return this.authService.registerFirstAdmin(body);
  }

  @Post("login")
  login(@Body() body: LoginDto) {
    return this.authService.login(body);
  }

  @Post("editors")
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles("admin")
  createEditor(
    @Req() req: { user: { id: number } },
    @Body() body: CreateEditorDto
  ) {
    return this.authService.createEditor(req.user.id, body);
  }
}
