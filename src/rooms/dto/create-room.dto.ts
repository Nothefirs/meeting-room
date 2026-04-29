import { IsString, IsNumber, MinLength, Min } from 'class-validator';

export class CreateRoomDto {
  @IsString()
  @MinLength(3)
  name!: string;

  @IsNumber()
  @Min(1)
  capacity!: number;
}
