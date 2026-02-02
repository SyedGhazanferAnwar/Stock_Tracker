import { Controller, Get, Query } from '@nestjs/common';
import { StockApiService } from '../common/stock-api.service';

@Controller('market')
export class MarketController {
    constructor(private readonly stockApiService: StockApiService) { }

    @Get('movers')
    async getMarketMovers(@Query('type') type?: string) {
        const moverType = type === 'losers' ? 'losers' : 'gainers';
        const movers = await this.stockApiService.getMarketMovers(moverType);

        return movers.map((stock: any) => ({
            symbol: stock.symbol,
            name: stock.name,
            price: stock.price,
            change: stock.change,
        }));
    }

    @Get('gainers')
    async getGainers() {
        return this.getMarketMovers('gainers');
    }

    @Get('losers')
    async getLosers() {
        return this.getMarketMovers('losers');
    }
}
