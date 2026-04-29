import { Controller, Get, Param, UseGuards, Request } from '@nestjs/common';
import { BookingsService } from '../bookings/bookings.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

interface RequestWithUser {
  user: { id: number; role: string; email: string };
}

@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(private readonly bookingsService: BookingsService) {}

  @Get(':id/bookings')
  getUserBookings(@Param('id') id: string, @Request() req: RequestWithUser) {
    return this.bookingsService.findFutureByUser(+id, req.user);
  }
}
