import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Room } from './entities/room.entity';
import { Booking } from '../bookings/entities/booking.entity';
import { RoomsService } from './rooms.service';
import { RoomsController } from './rooms.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Room, Booking])],
  providers: [RoomsService],
  controllers: [RoomsController],
})
export class RoomsModule {}
