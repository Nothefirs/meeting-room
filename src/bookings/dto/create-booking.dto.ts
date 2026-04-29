import { IsNumber, IsISO8601 } from 'class-validator';

export class CreateBookingDto {
  @IsNumber()
  roomId!: number;

  @IsISO8601()
  startTime!: string;

  @IsISO8601()
  endTime!: string;

  @IsNumber()
  userId!: number;
}
