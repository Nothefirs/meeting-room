import {
  Injectable,
  BadRequestException,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThan, MoreThan, DataSource } from 'typeorm';
import { Booking } from './entities/booking.entity';
import { CreateBookingDto } from './dto/create-booking.dto';
import { Room } from '../rooms/entities/room.entity';
import { User } from '../users/entities/user.entity';

@Injectable()
export class BookingsService {
  constructor(
    private dataSource: DataSource,
    @InjectRepository(Booking)
    private bookingsRepository: Repository<Booking>,
    @InjectRepository(Room)
    private roomsRepository: Repository<Room>,
    @InjectRepository(User)
    private usersRepository: Repository<User>,
  ) {}

  async create(dto: CreateBookingDto) {
    const { roomId, userId, startTime, endTime } = dto;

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
        'Не можна створювати бронювання на минулий час',
      );
    }

    return this.dataSource.transaction(async (manager) => {
      const room = await manager.findOne(Room, {
        where: { id: roomId },
        lock: { mode: 'pessimistic_write' },
      });

      if (!room) {
        throw new NotFoundException('Кімнату не знайдено');
      }

      const user = await manager.findOne(User, {
        where: { id: userId },
      });

      if (!user) {
        throw new NotFoundException('Користувача не знайдено');
      }

      const conflict = await manager.findOne(Booking, {
        where: {
          room: { id: roomId },
          startTime: LessThan(end),
          endTime: MoreThan(start),
        },
        lock: { mode: 'pessimistic_write' },
      });

      if (conflict) {
        throw new BadRequestException('Ця кімната вже заброньована на цей час');
      }

      const booking = manager.create(Booking, {
        startTime: start,
        endTime: end,
        room,
        user,
      });

      return manager.save(booking);
    });
  }

  async remove(id: number, currentUser: { id: number; role: string }) {
    const booking = await this.bookingsRepository.findOne({
      where: { id },
      relations: ['user'],
    });

    if (!booking) {
      throw new NotFoundException('Бронювання не знайдено');
    }

    const isAdmin = currentUser.role === 'admin';
    const isOwner = booking.user.id === currentUser.id;

    if (!isAdmin && !isOwner) {
      throw new ForbiddenException('Ви можете видаляти лише власні бронювання');
    }

    if (!isAdmin && booking.startTime < new Date()) {
      throw new BadRequestException(
        'Не можна скасувати бронювання, яке вже почалося або минуло',
      );
    }

    await this.bookingsRepository.softRemove(booking);
    return { message: 'Бронювання успішно скасовано (soft-deleted)' };
  }

  async findFutureByUser(
    targetUserId: number,
    currentUser: { id: number; role: string },
  ) {
    if (currentUser.role !== 'admin' && currentUser.id !== targetUserId) {
      throw new ForbiddenException(
        'Ви можете переглядати лише власні бронювання',
      );
    }

    return this.bookingsRepository.find({
      where: {
        user: { id: targetUserId },
        startTime: MoreThan(new Date()),
      },
      relations: ['room'],
      order: { startTime: 'ASC' },
    });
  }

  async findAll() {
    return this.bookingsRepository.find({
      relations: ['user', 'room'],
      order: {
        startTime: 'DESC',
      },
    });
  }
}
