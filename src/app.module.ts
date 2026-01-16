import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ProductsModule } from './products/products.module';
import { Product } from './products/product.entity';
import { CategoriesModule } from './categories/categories.module';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { OrdersModule } from './orders/orders.module';

@Module({
  imports: [
    // 👇 Conexión a MySQL
    TypeOrmModule.forRoot({   
      type: 'mysql',
      host: 'localhost',
      port: 3306,
      username: 'root',           
      password: '',     
      database: 'components_core_db',
      autoLoadEntities: true,         // carga las entidades automáticamente
      synchronize: false,          // usamos la BD que ya creaste a mano
    }),

    ProductsModule,
    CategoriesModule,
    UsersModule,
    AuthModule,
    OrdersModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}