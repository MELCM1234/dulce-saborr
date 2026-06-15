
import {
  Injectable,
  BadRequestException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';

import { User } from './entities/user.entity';

@Injectable()
export class UsersService {

  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  findByEmail(email: string) {
    return this.userRepository.findOne({
      where: {
        email,
      },
      relations: {
        rol: true,
      },
    });
  }

  async create(data: any) {

    const existe = await this.findByEmail(
      data.email,
    );

    if (existe) {
      throw new BadRequestException(
        'El correo ya existe',
      );
    }

    let fortaleza = 'Débil';

    if (
      data.password.length >= 6 &&
      /[A-Za-z]/.test(data.password) &&
      /\d/.test(data.password)
    ) {
      fortaleza = 'Intermedia';
    }

    if (
      data.password.length >= 8 &&
      /[A-Z]/.test(data.password) &&
      /[a-z]/.test(data.password) &&
      /\d/.test(data.password) &&
      /[^A-Za-z0-9]/.test(data.password)
    ) {
      fortaleza = 'Fuerte';
    }

    const passwordEncriptada =
      await bcrypt.hash(
        data.password,
        10,
      );

    const usuario =
      this.userRepository.create({
        nombre: data.nombre,
        email: data.email,
        password: passwordEncriptada,
        fortaleza,
        estado: true,
        rol: {
          id: data.rolId,
        } as any,
      });

    return this.userRepository.save(
      usuario,
    );
  }

}

