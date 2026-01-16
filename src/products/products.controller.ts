import {
  Controller,
  Get,
  Query,
  Param,
  ParseIntPipe,
  Post,
  Body,
  Patch,
  Delete,
  UseGuards,
} from '@nestjs/common';
import { ProductsService } from './products.service';
import { Product } from './product.entity';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';

@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  // LISTA pública (con filtro opcional)
  // GET /products
  // GET /products?categoryId=1
  @Get()
  findAll(@Query('categoryId') categoryId?: string): Promise<Product[]> {
    const categoryIdNumber = categoryId ? Number(categoryId) : undefined;
    return this.productsService.findAll(categoryIdNumber);
  }

  @Get('admin')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'employee')
  findAdmin(
    @Query('page') page = '1',
    @Query('limit') limit = '10',
    @Query('search') search?: string,
    @Query('categoryId') categoryId?: string,
  ) {
    const pageNum = Number(page) || 1;
    const limitNum = Math.min(Number(limit) || 10, 50); // máx 50 por página
    const categoryIdNumber = categoryId ? Number(categoryId) : undefined;

    return this.productsService.findPaginated({
      page: pageNum,
      limit: limitNum,
      search: search?.trim() || undefined,
      categoryId: categoryIdNumber,
    });
  }

  // DETALLE (puede ser público)
  // GET /products/:id
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number): Promise<Product> {
    return this.productsService.findOne(id);
  }

  // A partir de aquí: solo admin/employee

  // POST /products
  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'employee')
  create(
    @Body()
    body: {
      name: string;
      brand: string;
      description?: string;
      price: number;
      stock: number;
      categoryId?: number;
      imageUrl?: string;
    },
  ): Promise<Product> {
    return this.productsService.create(body);
  }

  // PATCH /products/:id
  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'employee')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body()
    body: {
      name?: string;
      brand?: string;
      description?: string;
      price?: number;
      stock?: number;
      categoryId?: number | null;
      imageUrl?: string | null;
    },
  ): Promise<Product> {
    return this.productsService.update(id, body);
  }

  // DELETE /products/:id
  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'employee')
  async remove(@Param('id', ParseIntPipe) id: number): Promise<{ message: string }> {
    await this.productsService.remove(id);
    return { message: 'Producto eliminado' };
  }
}
