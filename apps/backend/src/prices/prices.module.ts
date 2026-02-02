import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { PricesController } from './prices.controller';
import { PricesService } from './prices.service';
import { StockPrice, StockPriceSchema } from './schemas/price.schema';

@Module({
    imports: [
        MongooseModule.forFeature([{ name: StockPrice.name, schema: StockPriceSchema }]),
    ],
    controllers: [PricesController],
    providers: [PricesService],
    exports: [PricesService],
})
export class PricesModule { }
