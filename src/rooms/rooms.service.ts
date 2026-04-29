import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Room } from './entities/room.entity';
import { CreateRoomDto } from './dto/create-room.dto';
import { Booking } from '../bookings/entities/booking.entity';

@Injectable()
export class RoomsService {
  constructor(
    @InjectRepository(Room)
    private roomsRepository: Repository<Room>,
  ) {}

  async create(dto: CreateRoomDto): Promise<Room> {
    return this.roomsRepository.save(this.roomsRepository.create(dto));
  }

  async getAvailableRooms(startTime: string, endTime: string): Promise<Room[]> {
    const start = new Date(startTime);
    const end = new Date(endTime);
    const now = new Date();

    if (start >= end) {
      throw new BadRequestException(
        'Час початку має бути раніше часу закінчення',
      );
    }
    if (start < now) {
      throw new BadRequestException(
        'Не можна шукати вільні кімнати у минулому',
      );
    }

    return this.roomsRepository
      .createQueryBuilder('room')
      .where((qb) => {
        const subQuery = qb
          .subQuery()
          .select('1')
          .from(Booking, 'booking')
          .where('booking.roomId = room.id')
          .andWhere('booking.startTime < :end')
          .andWhere('booking.endTime > :start')
          .getQuery();
        return 'NOT EXISTS ' + subQuery;
      })
      .setParameters({ start, end })
      .getMany();
  }
}
