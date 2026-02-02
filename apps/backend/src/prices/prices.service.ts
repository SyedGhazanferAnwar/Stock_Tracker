import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { StockPrice } from './schemas/price.schema';
import { StockApiService } from '../common/stock-api.service';

@Injectable()
export class PricesService {
    constructor(
        @InjectModel(StockPrice.name) private stockPriceModel: Model<StockPrice>,
        private stockApiService: StockApiService,
    ) { }

    async getPrice(ticker: string): Promise<any> {
        // Check cache first
        const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
        const cached = await this.stockPriceModel.findOne({
            ticker: ticker.toUpperCase(),
            updatedAt: { $gte: fiveMinutesAgo },
        });

        if (cached) {
            return cached;
        }

        try {
            // Fetch from API
            const data = await this.fetchExternalPrice(ticker);

            // Update cache
            const updated = await this.stockPriceModel.findOneAndUpdate(
                { ticker: ticker.toUpperCase() },
                {
                    ticker: ticker.toUpperCase(),
                    price: data.price,
                    timestamp: new Date(),
                    dividendYield: data.dividendYield || 0,
                    dividendPerShare: data.dividendPerShare || 0,
                    peRatio: data.peRatio || 0,
                    marketCap: data.marketCap || 0
                },
                { upsert: true, new: true },
            );

            return updated;
        } catch (error) {
            // If API fails, try to return stale cache data
            const staleCache = await this.stockPriceModel.findOne({ ticker: ticker.toUpperCase() });
            if (staleCache) {
                console.warn(`Using stale cache for ${ticker} due to API error`);
                return staleCache;
            }
            throw error;
        }
    }

    async getBatchPrices(tickers: string[]): Promise<any[]> {
        if (tickers.length === 0) return [];

        const upperTickers = tickers.map(t => t.toUpperCase());

        // Check cache for all tickers
        const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
        const cached = await this.stockPriceModel.find({
            ticker: { $in: upperTickers },
            updatedAt: { $gte: fiveMinutesAgo },
        });

        const cachedTickers = new Set(cached.map((c: any) => c.ticker));
        const missingTickers = upperTickers.filter(t => !cachedTickers.has(t));

        if (missingTickers.length === 0) {
            return cached;
        }

        // Fetch missing tickers from API
        const quotes = await this.stockApiService.getBatchQuotes(missingTickers);

        // Update cache for new quotes
        for (const quote of quotes) {
            await this.stockPriceModel.findOneAndUpdate(
                { ticker: quote.symbol },
                {
                    ticker: quote.symbol,
                    price: quote.price,
                    timestamp: new Date(),
                    peRatio: quote.pe || 0,
                    marketCap: quote.marketCap || 0,
                },
                { upsert: true, new: true },
            );
        }

        return [...cached, ...quotes];
    }

    private async fetchExternalPrice(ticker: string) {
        const quote = await this.stockApiService.getQuote(ticker);
        const dividendData = await this.calculateDividendYield(ticker);

        return {
            price: quote.price,
            peRatio: quote.pe || 0,
            dividendYield: dividendData.yield,
            dividendPerShare: dividendData.dividendPerShare,
            marketCap: quote.marketCap || 0,
        };
    }

    private async calculateDividendYield(ticker: string): Promise<{ yield: number; dividendPerShare: number }> {
        try {
            // For now, return 0 - we can add dividend data later
            return { yield: 0, dividendPerShare: 0 };
        } catch (error) {
            return { yield: 0, dividendPerShare: 0 };
        }
    }
}
