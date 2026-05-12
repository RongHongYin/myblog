import { IsEmail, IsString, MinLength } from "class-validator";

export class CreateEditorDto {
  @IsEmail()
  email!: string;

  @IsString()
  @MinLength(6)
  password!: string;
}
