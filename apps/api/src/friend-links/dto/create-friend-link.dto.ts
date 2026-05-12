import { IsInt, IsOptional, IsString, MaxLength, Min, MinLength } from "class-validator";

export class CreateFriendLinkDto {
  @IsString()
  @MinLength(1)
  @MaxLength(120)
  siteName!: string;

  @IsString()
  @MinLength(1)
  @MaxLength(500)
  siteUrl!: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  summary?: string;

  @IsString()
  @MinLength(1)
  @MaxLength(200)
  displayDomain!: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  avatarUrl?: string;

  /** 权重，≥1，越大越靠前；省略为 1 */
  @IsOptional()
  @IsInt()
  @Min(1)
  weight?: number;
}
