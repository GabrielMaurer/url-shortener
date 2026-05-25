import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule } from '@nestjs/config';
import { ShortenController } from './controller/shorten.controller';
import { ShortenService } from './service/shorten.service';
import { HttpModule } from '@nestjs/axios';

@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true }), HttpModule],
  controllers: [AppController, ShortenController],
  providers: [AppService, ShortenService],
})
export class AppModule {}
