import {
  IsEmail,
  IsString,
  MinLength,
  IsOptional,
  IsIn,
} from 'class-validator';

export class RegisterDto {
  @IsEmail({}, { message: 'Невірний формат пошти' })
  email!: string;

  @IsString()
  @MinLength(6, { message: 'Пароль має бути не менше 6 символів' })
  password!: string;

  @IsOptional()
  @IsString()
  @IsIn(['admin', 'user'], { message: 'Роль може бути тільки admin або user' })
  role?: string;
}
