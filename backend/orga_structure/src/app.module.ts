import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PositionModule } from './position/position.module';
import { AppController } from './app.controller';
import { AppService } from './app.service';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'mysql',
      host: 'localhost',
      port: 8889,           // ← MAMP port
      username: 'perago_user',
      password: '203192611nuha',
      database: 'orga_structure',
      entities: [__dirname + '/**/*.entity{.ts,.js}'],
      synchronize: true,    // auto-creates tables (perfect for dev)
      logging: true,        // ← you will SEE all SQL queries in terminal
    }),
    PositionModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}