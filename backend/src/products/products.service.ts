import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Product } from './entities/product.entity';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';

@Injectable()
export class ProductsService {

  constructor(
    @InjectRepository(Product)
    private productRepository: Repository<Product>,
  ) {}

  create(createProductDto: CreateProductDto) {

    const product =
      this.productRepository.create(createProductDto);

    return this.productRepository.save(product);
  }
  findAll() {
  return this.productRepository.find({
    where: {
      estado: true,
    },
  });
}

 

  async update(
    id: number,
    updateProductDto: UpdateProductDto,
  ) {

    await this.productRepository.update(
      id,
      updateProductDto,
    );

    return this.productRepository.findOne({
      where: { id },
    });
  }
  async remove(id: number) {

  await this.productRepository.update(
    id,
    { estado: false },
  );

  return {
    message: 'Producto desactivado correctamente',
  };
}

}   