import { Injectable } from '@nestjs/common';
import { StockApiService } from '../common/stock-api.service';

@Injectable()
export class TickerValidationService {
    constructor(private stockApiService: StockApiService) { }

    /**
     * Validate if a ticker symbol exists and is tradeable
     */
    async validateTicker(ticker: string): Promise<{ valid: boolean; name?: string; error?: string }> {
        if (!ticker || ticker.trim().length === 0) {
            return { valid: false, error: 'Ticker symbol is required' };
        }

        const cleanTicker = ticker.trim().toUpperCase();

        // Basic format validation
        if (!/^[A-Z]{1,5}$/.test(cleanTicker)) {
            return { valid: false, error: 'Invalid ticker format. Must be 1-5 letters.' };
        }

        try {
            const isValid = await this.stockApiService.validateTicker(cleanTicker);

            if (isValid) {
                // Get the stock name
                const quote = await this.stockApiService.getQuote(cleanTicker);
                return { valid: true, name: quote.name };
            }

            return { valid: false, error: `Ticker ${cleanTicker} not found` };
        } catch (error) {
            return { valid: false, error: 'Unable to validate ticker at this time' };
        }
    }

    /**
     * Validate multiple tickers at once
     */
    async validateTickers(tickers: string[]): Promise<Map<string, boolean>> {
        const results = new Map<string, boolean>();

        for (const ticker of tickers) {
            const result = await this.validateTicker(ticker);
            results.set(ticker.toUpperCase(), result.valid);
        }

        return results;
    }
}
