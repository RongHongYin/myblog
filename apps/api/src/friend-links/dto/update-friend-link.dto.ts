import { IsInt, IsOptional, IsString, MaxLength, Min, MinLength } from "class-validator";

export class UpdateFriendLinkDto {
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(120)
  siteName?: string;

  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(500)
  siteUrl?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  summary?: string;

  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  displayDomain?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  avatarUrl?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  weight?: number;
}
