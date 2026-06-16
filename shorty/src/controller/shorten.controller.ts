import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Redirect,
  HttpCode,
} from '@nestjs/common';
import { ShortenService } from '../service/shorten.service';

@Controller()
export class ShortenController {
  constructor(private readonly shortenService: ShortenService) {}

  @Post('shorten')
  @HttpCode(201)
  async shorten(@Body() body: { longUrl: string }) {
    const code = await this.shortenService.shorten(body.longUrl);
    return { code, shortUrl: `/r/${code}` };
  }

  @Get('r/:code')
  @Redirect()
  async redirect(@Param('code') code: string) {
    const longUrl = await this.shortenService.resolve(code);
    return { url: longUrl, statusCode: 302 };
  }
}
