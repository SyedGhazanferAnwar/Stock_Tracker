import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosInstance } from 'axios';

interface FMPQuote {
    symbol: string;
    name: string;
    price: number;
    changesPercentage: number;
    change: number;
    dayLow: number;
    dayHigh: number;
    yearHigh: number;
    yearLow: number;
    marketCap: number;
    priceAvg50: number;
    priceAvg200: number;
    volume: number;
    avgVolume: number;
    exchange: string;
    open: number;
    previousClose: number;
    eps: number;
    pe: number;
    earningsAnnouncement: string;
    sharesOutstanding: number;
    timestamp: number;
}

interface FMPDividend {
    date: string;
    label: string;
    adjDividend: number;
    dividend: number;
    recordDate: string;
    paymentDate: string;
    declarationDate: string;
}

@Injectable()
export class FmpApiService {
    private readonly logger = new Logger(FmpApiService.name);
    private readonly client: AxiosInstance;
    private readonly apiKey: string;
    private readonly baseUrl: string;
    private requestCount = 0;
    private readonly dailyLimit = 250;
    private useMockData = false;

    constructor(private configService: ConfigService) {
        this.apiKey = this.configService.get<string>('FMP_API_KEY') || '';
        this.baseUrl = this.configService.get<string>('FMP_BASE_URL') || 'https://financialmodelingprep.com/api/v3';

        // Check if API key is valid
        if (!this.apiKey || this.apiKey === 'demo' || this.apiKey === 'YOUR_API_KEY_HERE') {
            this.logger.warn('⚠️  FMP API key is missing or invalid. Using mock data. Get a free key at https://financialmodelingprep.com/developer/docs/');
            this.useMockData = true;
        }

        this.client = axios.create({
            baseURL: this.baseUrl,
            timeout: 10000,
        });

        this.client.interceptors.request.use((config) => {
            if (this.requestCount >= this.dailyLimit) {
                throw new Error('Daily API request limit reached');
            }
            this.requestCount++;
            return config;
        });

        this.client.interceptors.response.use(
            (response) => response,
            (error) => {
                this.logger.error(`FMP API Error: ${error.message}`);
                throw error;
            }
        );
    }

    private getMockMarketMovers(type: 'gainers' | 'losers'): FMPQuote[] {
        const gainers = [
            { symbol: 'NVDA', name: 'NVIDIA Corporation', price: 875.50, changesPercentage: 5.2, change: 43.25, pe: 65.5, marketCap: 2150000000000 },
            { symbol: 'AMD', name: 'Advanced Micro Devices', price: 185.30, changesPercentage: 4.8, change: 8.50, pe: 45.2, marketCap: 299000000000 },
            { symbol: 'TSLA', name: 'Tesla Inc', price: 245.60, changesPercentage: 3.9, change: 9.20, pe: 75.3, marketCap: 780000000000 },
            { symbol: 'META', name: 'Meta Platforms Inc', price: 485.20, changesPercentage: 3.5, change: 16.40, pe: 28.5, marketCap: 1230000000000 },
            { symbol: 'GOOGL', name: 'Alphabet Inc', price: 142.80, changesPercentage: 2.8, change: 3.90, pe: 24.8, marketCap: 1800000000000 },
        ];

        const losers = [
            { symbol: 'INTC', name: 'Intel Corporation', price: 42.30, changesPercentage: -4.2, change: -1.85, pe: 18.5, marketCap: 178000000000 },
            { symbol: 'PYPL', name: 'PayPal Holdings', price: 62.40, changesPercentage: -3.8, change: -2.45, pe: 15.2, marketCap: 68000000000 },
            { symbol: 'SNAP', name: 'Snap Inc', price: 11.20, changesPercentage: -3.5, change: -0.40, pe: -12.5, marketCap: 18000000000 },
            { symbol: 'UBER', name: 'Uber Technologies', price: 68.90, changesPercentage: -2.9, change: -2.05, pe: 32.1, marketCap: 138000000000 },
            { symbol: 'LYFT', name: 'Lyft Inc', price: 14.50, changesPercentage: -2.7, change: -0.40, pe: -8.5, marketCap: 5200000000 },
        ];

        return (type === 'gainers' ? gainers : losers).map(stock => ({
            ...stock,
            dayLow: stock.price * 0.98,
            dayHigh: stock.price * 1.02,
            yearHigh: stock.price * 1.25,
            yearLow: stock.price * 0.75,
            priceAvg50: stock.price * 0.95,
            priceAvg200: stock.price * 0.90,
            volume: 15000000,
            avgVolume: 12000000,
            exchange: 'NASDAQ',
            open: stock.price * 0.99,
            previousClose: stock.price - stock.change,
            eps: stock.price / (stock.pe || 20),
            earningsAnnouncement: '2026-03-15T00:00:00.000Z',
            sharesOutstanding: stock.marketCap / stock.price,
            timestamp: Date.now(),
        })) as FMPQuote[];
    }

    /**
     * Get real-time quote for a single ticker
     */
    async getQuote(ticker: string): Promise<FMPQuote> {
        if (this.useMockData) {
            // Return mock data for common tickers
            const mockData: Record<string, Partial<FMPQuote>> = {
                'AAPL': { symbol: 'AAPL', name: 'Apple Inc', price: 185.50, pe: 29.5, marketCap: 2900000000000, changesPercentage: 1.2, change: 2.20 },
                'MSFT': { symbol: 'MSFT', name: 'Microsoft Corporation', price: 415.30, pe: 35.2, marketCap: 3100000000000, changesPercentage: 0.8, change: 3.30 },
                'GOOGL': { symbol: 'GOOGL', name: 'Alphabet Inc', price: 142.80, pe: 24.8, marketCap: 1800000000000, changesPercentage: 0.5, change: 0.70 },
                'AMZN': { symbol: 'AMZN', name: 'Amazon.com Inc', price: 178.90, pe: 48.5, marketCap: 1850000000000, changesPercentage: 1.5, change: 2.65 },
                'NVDA': { symbol: 'NVDA', name: 'NVIDIA Corporation', price: 875.50, pe: 65.5, marketCap: 2150000000000, changesPercentage: 2.1, change: 18.00 },
            };

            const mock = mockData[ticker.toUpperCase()] || {
                symbol: ticker.toUpperCase(),
                name: `${ticker.toUpperCase()} Inc`,
                price: 100 + Math.random() * 200,
                pe: 20 + Math.random() * 30,
                marketCap: 50000000000 + Math.random() * 500000000000,
                changesPercentage: (Math.random() - 0.5) * 5,
                change: (Math.random() - 0.5) * 10,
            };

            return {
                ...mock,
                dayLow: mock.price! * 0.98,
                dayHigh: mock.price! * 1.02,
                yearHigh: mock.price! * 1.25,
                yearLow: mock.price! * 0.75,
                priceAvg50: mock.price! * 0.95,
                priceAvg200: mock.price! * 0.90,
                volume: 10000000 + Math.random() * 20000000,
                avgVolume: 12000000,
                exchange: 'NASDAQ',
                open: mock.price! * 0.99,
                previousClose: mock.price! - mock.change!,
                eps: mock.price! / (mock.pe || 20),
                earningsAnnouncement: '2026-03-15T00:00:00.000Z',
                sharesOutstanding: mock.marketCap! / mock.price!,
                timestamp: Date.now(),
            } as FMPQuote;
        }

        try {
            const response = await this.client.get<FMPQuote[]>(`/quote/${ticker.toUpperCase()}`, {
                params: { apikey: this.apiKey }
            });
            if (!response.data || response.data.length === 0) {
                throw new Error(`Ticker ${ticker} not found`);
            }
            return response.data[0];
        } catch (error: any) {
            if (error.response?.status === 401) {
                this.logger.warn('FMP API key invalid, switching to mock data');
                this.useMockData = true;
                return this.getQuote(ticker); // Retry with mock data
            }
            throw error;
        }
    }

    /**
     * Get quotes for multiple tickers in one request
     */
    async getBatchQuotes(tickers: string[]): Promise<FMPQuote[]> {
        if (tickers.length === 0) return [];

        if (this.useMockData) {
            return Promise.all(tickers.map(t => this.getQuote(t)));
        }

        try {
            const tickerList = tickers.map(t => t.toUpperCase()).join(',');
            const response = await this.client.get(`/quote/${tickerList}`, {
                params: { apikey: this.apiKey }
            });
            return response.data || [];
        } catch (error: any) {
            if (error.response?.status === 401) {
                this.logger.warn('FMP API key invalid, switching to mock data');
                this.useMockData = true;
                return this.getBatchQuotes(tickers);
            }
            throw error;
        }
    }

    /**
     * Get dividend history for a ticker
     */
    async getDividendHistory(ticker: string): Promise<FMPDividend[]> {
        if (this.useMockData) {
            // Return mock dividend data
            return [
                {
                    date: '2026-01-15',
                    label: 'January 15, 2026',
                    adjDividend: 0.24,
                    dividend: 0.24,
                    recordDate: '2026-01-10',
                    paymentDate: '2026-01-15',
                    declarationDate: '2026-01-05',
                },
                {
                    date: '2025-10-15',
                    label: 'October 15, 2025',
                    adjDividend: 0.24,
                    dividend: 0.24,
                    recordDate: '2025-10-10',
                    paymentDate: '2025-10-15',
                    declarationDate: '2025-10-05',
                },
            ];
        }

        try {
            const response = await this.client.get(`/historical-price-full/stock_dividend/${ticker.toUpperCase()}`, {
                params: { apikey: this.apiKey }
            });
            return response.data.historical || [];
        } catch (error: any) {
            if (error.response?.status === 401) {
                this.useMockData = true;
                return this.getDividendHistory(ticker);
            }
            return [];
        }
    }

    /**
     * Validate if a ticker symbol exists
     */
    async validateTicker(ticker: string): Promise<boolean> {
        if (this.useMockData) {
            // Accept common tickers in mock mode
            const validTickers = ['AAPL', 'MSFT', 'GOOGL', 'AMZN', 'NVDA', 'TSLA', 'META', 'AMD', 'INTC', 'NFLX'];
            return validTickers.includes(ticker.toUpperCase());
        }

        try {
            const quote = await this.getQuote(ticker);
            return !!quote && !!quote.price;
        } catch {
            return false;
        }
    }

    /**
     * Get market movers (gainers/losers)
     */
    async getMarketMovers(type: 'gainers' | 'losers' = 'gainers'): Promise<FMPQuote[]> {
        if (this.useMockData) {
            this.logger.log(`📊 Returning mock ${type} data (API key not configured)`);
            return this.getMockMarketMovers(type);
        }

        try {
            const endpoint = type === 'gainers' ? '/stock_market/gainers' : '/stock_market/losers';
            const response = await this.client.get(endpoint, {
                params: { apikey: this.apiKey }
            });
            return (response.data || []).slice(0, 10); // Return top 10
        } catch (error: any) {
            if (error.response?.status === 401) {
                this.logger.warn('FMP API key invalid, switching to mock data');
                this.useMockData = true;
                return this.getMarketMovers(type);
            }
            this.logger.error(`Failed to fetch ${type}: ${error.message}`);
            return this.getMockMarketMovers(type); // Fallback to mock data
        }
    }

    /**
     * Get current request count (for monitoring)
     */
    getRequestCount(): number {
        return this.requestCount;
    }

    /**
     * Reset request count (call this daily via cron)
     */
    resetRequestCount(): void {
        this.requestCount = 0;
    }
}
