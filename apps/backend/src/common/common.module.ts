import { Module, Global } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { StockApiService } from './stock-api.service';
import { StocksController } from './stocks.controller';

@Global()
@Module({
    imports: [ConfigModule],
    controllers: [StocksController],
    providers: [StockApiService],
    exports: [StockApiService],
})
export class CommonModule { }

