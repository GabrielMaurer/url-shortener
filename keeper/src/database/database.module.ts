import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createPool } from 'mysql2/promise';

export const DB_POOL = 'DB_POOL';

@Module({
  providers: [
    {
      provide: DB_POOL,
      inject: [ConfigService],
      useFactory: (config: ConfigService) =>
        createPool({
          host: config.getOrThrow<string>('DB_HOST'),
          port: config.get<number>('DB_PORT') ?? 3306,
          database: config.getOrThrow<string>('DB_NAME'),
          user: config.getOrThrow<string>('DB_USER'),
          password: config.getOrThrow<string>('DB_PASSWORD'),
        }),
    },
  ],
  exports: [DB_POOL],
})
export class DatabaseModule {}
