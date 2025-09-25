import { ClassSerializerInterceptor, Controller, Get, Post, Req, UseGuards, UseInterceptors } from '@nestjs/common';
import { Request } from 'express';

import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CreateUserDto } from './dto/create-user.dto';
import { UsersService } from './users.service';

@Controller('users')
@UseInterceptors(ClassSerializerInterceptor)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  // signup is exposed via /auth/signup for clarity, but keeping here for potential extension
  @Post('signup')
  async signup(@Req() req: Request) {
    const dto = req.body as CreateUserDto;
    const user = await this.usersService.create(dto);
    return user;
  }

  @UseGuards(JwtAuthGuard)
  @Get('me')
  async me(@Req() req: Request) {
    // user injected by JwtStrategy
    return req.user;
  }
}
