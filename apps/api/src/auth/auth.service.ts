import { ForbiddenException, Injectable, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { User } from "@prisma/client";
import { compare, hash } from "bcryptjs";
import { PrismaService } from "../prisma/prisma.service";
import { CreateEditorDto } from "./dto/create-editor.dto";
import { LoginDto } from "./dto/login.dto";
import { RegisterAdminDto } from "./dto/register-admin.dto";

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService
  ) {}

  async registerFirstAdmin(input: RegisterAdminDto) {
    const userCount = await this.prisma.user.count();
    if (userCount > 0) {
      throw new UnauthorizedException("管理员已存在，请直接登录。");
    }

    const passwordHash = await hash(input.password, 10);
    const user = await this.prisma.user.create({
      data: {
        email: input.email,
        password: passwordHash,
        role: "admin"
      }
    });

    return this.buildLoginResponse(user);
  }

  async login(input: LoginDto) {
    const user = await this.prisma.user.findUnique({ where: { email: input.email } });
    if (!user) {
      throw new UnauthorizedException("邮箱或密码错误。");
    }

    const passwordMatched = await compare(input.password, user.password);
    if (!passwordMatched) {
      throw new UnauthorizedException("邮箱或密码错误。");
    }

    return this.buildLoginResponse(user);
  }

  async createEditor(currentUserId: number, input: CreateEditorDto) {
    const currentUser = await this.prisma.user.findUnique({ where: { id: currentUserId } });
    if (!currentUser || currentUser.role !== "admin") {
      throw new ForbiddenException("仅管理员可创建编辑账号。");
    }

    const existed = await this.prisma.user.findUnique({ where: { email: input.email } });
    if (existed) {
      throw new ForbiddenException("该邮箱已存在。");
    }

    const passwordHash = await hash(input.password, 10);
    return this.prisma.user.create({
      data: {
        email: input.email,
        password: passwordHash,
        role: "editor"
      },
      select: {
        id: true,
        email: true,
        role: true,
        createdAt: true
      }
    });
  }

  async validateUser(userId: number) {
    return this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        role: true
      }
    });
  }

  private buildLoginResponse(user: User) {
    const token = this.jwtService.sign({
      sub: user.id,
      email: user.email,
      role: user.role
    });

    return {
      accessToken: token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role
      }
    };
  }
}
