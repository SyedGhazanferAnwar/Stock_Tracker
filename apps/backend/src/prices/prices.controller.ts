import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { PricesService } from './prices.service';

@Controller('prices')
@UseGuards(AuthGuard('jwt'))
export class PricesController {
    constructor(private readonly pricesService: PricesService) { }

    @Get(':ticker')
    getPrice(@Param('ticker') ticker: string) {
        return this.pricesService.getPrice(ticker.toUpperCase());
    }
}
