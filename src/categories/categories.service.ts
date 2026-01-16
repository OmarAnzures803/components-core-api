import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Category } from './category.entity';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(Category)
    private readonly categoriesRepository: Repository<Category>,
  ) {}

  // LISTAR
  findAll(): Promise<Category[]> {
    return this.categoriesRepository.find({
      order: { name: 'ASC' },
    });
  }

  // OBTENER UNA
  async findOne(id: number): Promise<Category> {
    const category = await this.categoriesRepository.findOne({ where: { id } });

    if (!category) {
      throw new NotFoundException('Categoría no encontrada');
    }

    return category;
  }

  // CREAR
  async create(data: { name: string; description?: string }): Promise<Category> {
    const category = this.categoriesRepository.create({
      name: data.name,
      description: data.description ?? null,
    });
    return this.categoriesRepository.save(category);
  }

  // ACTUALIZAR
  async update(
    id: number,
    data: { name?: string; description?: string },
  ): Promise<Category> {
    const category = await this.findOne(id);

    if (data.name !== undefined) {
      category.name = data.name;
    }

    if (data.description !== undefined) {
      category.description = data.description ?? null;
    }

    return this.categoriesRepository.save(category);
  }

  // BORRAR
  async remove(id: number): Promise<void> {
    const result = await this.categoriesRepository.delete(id);

    if (result.affected === 0) {
      throw new NotFoundException('Categoría no encontrada');
    }
  }
}
