import { Controller, Get, Param, HttpException, HttpStatus } from '@nestjs/common';
import { PricesService } from './prices.service';
import { TickerValidationService } from './ticker-validation.service';

@Controller('prices')
export class PricesController {
    constructor(
        private readonly pricesService: PricesService,
        private readonly tickerValidationService: TickerValidationService,
    ) { }

    @Get(':ticker')
    async getPrice(@Param('ticker') ticker: string) {
        if (!ticker || ticker.trim().length === 0) {
            throw new HttpException('Ticker is required', HttpStatus.BAD_REQUEST);
        }

        try {
            const price = await this.pricesService.getPrice(ticker);
            return price;
        } catch (error) {
            if (error instanceof HttpException) {
                throw error;
            }
            throw new HttpException(
                `Failed to fetch price for ${ticker}`,
                HttpStatus.INTERNAL_SERVER_ERROR
            );
        }
    }

    @Get('validate/:ticker')
    async validateTicker(@Param('ticker') ticker: string) {
        const result = await this.tickerValidationService.validateTicker(ticker);
        return result;
    }
}
