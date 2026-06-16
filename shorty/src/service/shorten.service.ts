import {
  Injectable,
  BadGatewayException,
  NotFoundException,
} from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
import { nanoid } from 'nanoid';
import { isAxiosError } from 'axios';

@Injectable()
export class ShortenService {
  private readonly keeperUrl: string;
  private readonly apiKey: string;

  constructor(
    private readonly http: HttpService,
    private readonly config: ConfigService,
  ) {
    this.keeperUrl = this.config.getOrThrow<string>('KEEPER_URL');
    this.apiKey = this.config.getOrThrow<string>('KEEPER_API_KEY');
  }

  private get headers() {
    return { 'x-api-key': this.apiKey };
  }

  async shorten(longUrl: string): Promise<string> {
    const code = nanoid(7);

    try {
      await firstValueFrom(
        this.http.post(
          `${this.keeperUrl}/url`,
          { code, longUrl },
          { headers: this.headers },
        ),
      );
    } catch (err) {
      console.log(err);
      throw new BadGatewayException('Could not reach Keeper');
    }

    return code;
  }

  async resolve(code: string): Promise<string> {
    try {
      const { data } = await firstValueFrom(
        this.http.get<{ code: string; longUrl: string }>(
          `${this.keeperUrl}/url/${code}`,
          {
            headers: this.headers,
          },
        ),
      );
      return data.longUrl;
    } catch (err) {
      if (isAxiosError(err) && err.response?.status === 404) {
        throw new NotFoundException(`Code "${code}" not found`);
      }
      throw new BadGatewayException('Could not reach Keeper');
    }
  }
}
