import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { StockPrice } from './schemas/price.schema';

@Injectable()
export class PricesService {
    constructor(
        @InjectModel(StockPrice.name) private priceModel: Model<StockPrice>,
    ) { }

    async getPrice(ticker: string): Promise<number> {
        // Check cache (MongoDB) first - simple validity check (e.g. 5 mins)
        const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
        const cached = await this.priceModel.findOne({
            ticker,
            updatedAt: { $gte: fiveMinutesAgo },
        });

        if (cached) {
            return cached.price;
        }

        // If not cached or stale, fetch from external API
        // MOCKING EXTERNAL API for now to avoid key dependency
        const price = await this.fetchExternalPrice(ticker);

        // Update cache
        await this.priceModel.findOneAndUpdate(
            { ticker },
            { ticker, price, timestamp: new Date() },
            { upsert: true, new: true },
        );

        return price;
    }

    private async fetchExternalPrice(ticker: string): Promise<number> {
        // Deterministic mock price based on ticker string hash
        const hash = ticker.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
        const basePrice = (hash % 500) + 50; // Price between 50 and 550
        const randomFluctuation = (Math.random() * 10) - 5;
        return parseFloat((basePrice + randomFluctuation).toFixed(2));
    }
}
