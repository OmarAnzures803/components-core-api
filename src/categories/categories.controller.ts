import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Body,
  Patch,
  Delete,
  UseGuards,
} from '@nestjs/common';
import { CategoriesService } from './categories.service';
import { Category } from './category.entity';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@Controller('categories')
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  // GET /categories  (público, para filtros del catálogo)
  @Get()
  findAll(): Promise<Category[]> {
    return this.categoriesService.findAll();
  }

  // GET /categories/:id  (también puede ser público)
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number): Promise<Category> {
    return this.categoriesService.findOne(id);
  }

  // POST /categories  (solo admin / employee)
  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'employee')
  create(
    @Body()
    body: { name: string; description?: string },
  ): Promise<Category> {
    return this.categoriesService.create(body);
  }

  // PATCH /categories/:id
  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'employee')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body()
    body: { name?: string; description?: string },
  ): Promise<Category> {
    return this.categoriesService.update(id, body);
  }

  // DELETE /categories/:id
  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'employee')
  async remove(@Param('id', ParseIntPipe) id: number): Promise<{ message: string }> {
    await this.categoriesService.remove(id);
    return { message: 'Categoría eliminada' };
  }
}

