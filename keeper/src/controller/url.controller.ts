import {
  Body,
  Controller,
  Get,
  NotFoundException,
  Param,
  Post,
  HttpCode,
} from '@nestjs/common';
import { UrlRepository } from '../repository/url.repository';

@Controller('url')
export class UrlController {
  constructor(private readonly urls: UrlRepository) {}

  @Post()
  @HttpCode(201)
  async save(@Body() body: { code: string; longUrl: string }) {
    await this.urls.save(body.code, body.longUrl);
    return { code: body.code };
  }

  @Get(':code')
  async findByCode(@Param('code') code: string) {
    const record = await this.urls.findByCode(code);
    if (!record) throw new NotFoundException(`Code "${code}" not found`);
    return { code: record.code, longUrl: record.long_url };
  }
}
