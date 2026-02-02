import { Controller, Get, Param } from '@nestjs/common';
import { StockApiService } from '../common/stock-api.service';

@Controller('stocks')
export class StocksController {
    constructor(private readonly stockApiService: StockApiService) { }

    @Get(':ticker/profile')
    async getCompanyProfile(@Param('ticker') ticker: string) {
        return this.stockApiService.getCompanyProfile(ticker);
    }
}
