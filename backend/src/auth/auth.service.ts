import {
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';

import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

import { UsersService } from '../users/users.service';
import { LogsService } from '../logs/logs.service';

@Injectable()
export class AuthService {

  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly logsService: LogsService,
  ) {}

  async validateUser(
    email: string,
    password: string,
    ip: string,
    browser: string,
  ) {

    const user =
      await this.usersService.findByEmail(
        email,
      );

    if (!user) {
      throw new UnauthorizedException(
        'Usuario no encontrado',
      );
    }

    const passwordValida =
      await bcrypt.compare(
        password,
        user.password,
      );

    if (!passwordValida) {
      throw new UnauthorizedException(
        'Contraseña incorrecta',
      );
    }

    await this.logsService.registrarIngreso(
      user.email,
      ip,
      browser,
    );

    const payload = {
      sub: user.id,
      email: user.email,
      rol: user.rol.nombre,
    };

    return {
      access_token:
        this.jwtService.sign(payload),

      usuario: {
        id: user.id,
        nombre: user.nombre,
        email: user.email,
        rol: user.rol.nombre,
      },
    };
  }

  async logout(
    email: string,
    ip: string,
    browser: string,
  ) {

    await this.logsService.registrarSalida(
      email,
      ip,
      browser,
    );

    return {
      message: 'Sesión cerrada correctamente',
    };
  }
}