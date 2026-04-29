import { IsEmail, IsString } from 'class-validator';

export class LoginDto {
  @IsEmail({}, { message: 'Невірний формат пошти' })
  email!: string;

  @IsString()
  password!: string;
}
