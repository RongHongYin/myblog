import { IsArray, IsIn, IsInt, IsOptional, IsString, MaxLength, MinLength, Min } from "class-validator";

export class CreatePostDto {
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  title!: string;

  /** 可选；留空时由服务端根据标题自动生成唯一 slug */
  @IsOptional()
  @IsString()
  @MaxLength(200)
  slug?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  summary?: string;

  @IsString()
  @MinLength(1)
  content!: string;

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

  /** 置顶权重：不传或 null 表示不置顶；≥1，越大越靠前 */
  @IsOptional()
  @IsInt()
  @Min(1)
  pinnedWeight?: number | null;
}
