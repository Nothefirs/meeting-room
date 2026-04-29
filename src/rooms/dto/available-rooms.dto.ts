import { IsISO8601 } from 'class-validator';

export class AvailableRoomsDto {
  @IsISO8601()
  start_time!: string;

  @IsISO8601()
  end_time!: string;
}
