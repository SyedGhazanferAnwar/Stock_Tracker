import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { PortfoliosController } from './portfolios.controller';
import { PortfoliosService } from './portfolios.service';
import { Portfolio, PortfolioSchema } from './schemas/portfolio.schema';
import { PricesModule } from '../prices/prices.module';

@Module({
    imports: [
        MongooseModule.forFeature([{ name: 'Portfolio', schema: PortfolioSchema }]),
        PricesModule,
    ],
    controllers: [PortfoliosController],
    providers: [PortfoliosService],
    exports: [PortfoliosService],
})
export class PortfoliosModule { }
