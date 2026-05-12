import { IsArray, IsIn, IsInt, IsOptional, IsString, MaxLength, MinLength, Min } from "class-validator";

export class UpdatePostDto {
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  title?: string;

  /** 可选；传空字符串表示按当前标题重新生成 slug */
  @IsOptional()
  @IsString()
  @MaxLength(200)
  slug?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  summary?: string;

  @IsOptional()
  @IsString()
  @MinLength(1)
  content?: string;

  @IsOptional()
  @IsIn(["draft", "published"])
  status?: "draft" | "published";

  @IsOptional()
  @IsString()
  publishedAt?: string;

  @IsOptional()
  @IsInt()
  categoryId?: number | null;

  @IsOptional()
  @IsArray()
  @IsInt({ each: true })
  tagIds?: number[];

  /** 置顶权重：传 null 取消置顶；≥1，越大越靠前 */
  @IsOptional()
  @IsInt()
  @Min(1)
  pinnedWeight?: number | null;
}
