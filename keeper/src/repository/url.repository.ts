import { Inject, Injectable } from '@nestjs/common';
import type { Pool } from 'mysql2/promise';
import { DB_POOL } from '../database/database.module';

export interface UrlRecord {
  id: number;
  code: string;
  long_url: string;
  created_at: Date;
}

@Injectable()
export class UrlRepository {
  constructor(@Inject(DB_POOL) private readonly pool: Pool) {}

  async save(code: string, longUrl: string): Promise<void> {
    await this.pool.execute('INSERT INTO urls (code, long_url) VALUES (?, ?)', [
      code,
      longUrl,
    ]);
  }

  async findByCode(code: string): Promise<UrlRecord | null> {
    const [rows] = await this.pool.execute<any[]>(
      'SELECT * FROM urls WHERE code = ?',
      [code],
    );
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
    return rows[0] ?? null;
  }
}
