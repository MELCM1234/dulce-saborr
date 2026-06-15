

import {
  Body,
  Controller,
  Post,
  Req,
} from '@nestjs/common';

import type { Request } from 'express';

import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';

@Controller('auth')
export class AuthController {

  constructor(
    private readonly authService: AuthService,
  ) {}

  @Post('login')
  login(
    @Body() loginDto: LoginDto,
    @Req() req: Request,
  ) {
    return this.authService.validateUser(
      loginDto.email,
      loginDto.password,
      req.ip || '',
      String(req.headers['user-agent'] || ''),
    );
  }

  @Post('logout')
  logout(
    @Body('email') email: string,
    @Req() req: Request,
  ) {
    return this.authService.logout(
      email,
      req.ip || '',
      String(req.headers['user-agent'] || ''),
    );
  }

}

