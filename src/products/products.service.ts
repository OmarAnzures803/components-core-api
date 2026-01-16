import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from './product.entity';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private readonly productsRepository: Repository<Product>,
  ) {}

  // LISTAR (con filtro opcional por categoría)
  findAll(categoryId?: number): Promise<Product[]> {
    if (categoryId) {
      return this.productsRepository.find({
        where: { categoryId },
        order: { name: 'ASC' },
      });
    }

    return this.productsRepository.find({
      order: { name: 'ASC' },
    });
  }

  // OBTENER UNO POR ID
  async findOne(id: number): Promise<Product> {
    const product = await this.productsRepository.findOne({ where: { id } });

    if (!product) {
      throw new NotFoundException('Producto no encontrado');
    }

    return product;
  }

  // CREAR
  async create(data: {
    name: string;
    brand: string;
    description?: string;
    price: number;
    stock: number;
    categoryId?: number;
    imageUrl?: string;
  }): Promise<Product> {
    // OJO: si en la entidad price es string, conviértelo:
    
      // si tu Product.price es string:
      // price: data.price.toString(),
    const product = this.productsRepository.create({
      ...data,
    });

    return this.productsRepository.save(product);
  }

  // ACTUALIZAR
  async update(
    id: number,
    data: {
      name?: string;
      brand?: string;
      description?: string;
      price?: number;
      stock?: number;
      categoryId?: number | null;
      imageUrl?: string | null;
    },
  ): Promise<Product> {
    const product = await this.findOne(id); // reutilizamos findOne con NotFound

    if (data.name !== undefined) product.name = data.name;
    if (data.brand !== undefined) product.brand = data.brand;
    if (data.description !== undefined) product.description = data.description;
    if (data.price !== undefined) {
      // si tu Product.price es string:
      // product.price = data.price.toString();
      (product as any).price = data.price;
    }
    if (data.stock !== undefined) product.stock = data.stock;
    if (data.categoryId !== undefined) product.categoryId = data.categoryId ?? null;
    if (data.imageUrl !== undefined) product.imageUrl = data.imageUrl ?? null;

    return this.productsRepository.save(product);
  }

  // BORRAR
  async remove(id: number): Promise<void> {
    const result = await this.productsRepository.delete(id);

    if (result.affected === 0) {
      throw new NotFoundException('Producto no encontrado');
    }
  }

  // LISTA PAGINADA PARA ADMIN
async findPaginated(options: {
  page: number;
  limit: number;
  search?: string;
  categoryId?: number;
}): Promise<{ items: Product[]; total: number; page: number; limit: number }> {
  const { page, limit, search, categoryId } = options;

  const qb = this.productsRepository.createQueryBuilder('product');

  if (categoryId) {
    qb.andWhere('product.categoryId = :categoryId', { categoryId });
  }

  if (search && search.trim() !== '') {
    qb.andWhere(
      '(product.name LIKE :q OR product.brand LIKE :q)',
      { q: `%${search.trim()}%` },
    );
  }

  qb.orderBy('product.name', 'ASC');

  const [items, total] = await qb
    .skip((page - 1) * limit)
    .take(limit)
    .getManyAndCount();

  return { items, total, page, limit };
}

}

