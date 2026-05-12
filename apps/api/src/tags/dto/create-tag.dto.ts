import { IsString, MaxLength, MinLength } from "class-validator";

export class CreateTagDto {
  @IsString()
  @MinLength(1)
  @MaxLength(50)
  name!: string;

  @IsString()
  @MinLength(1)
  @MaxLength(80)
  slug!: string;
}
