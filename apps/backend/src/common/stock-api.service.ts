import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosInstance } from 'axios';

interface FinnhubQuote {
    c: number;  // Current price
    h: number;  // High price of the day
    l: number;  // Low price of the day
    o: number;  // Open price of the day
    pc: number; // Previous close price
    t: number;  // Timestamp
}

interface FinnhubProfile {
    country: string;
    currency: string;
    exchange: string;
    ipo: string;
    marketCapitalization: number;
    name: string;
    phone: string;
    shareOutstanding: number;
    ticker: string;
    weburl: string;
    logo: string;
    finnhubIndustry: string;
}

interface AlphaVantageQuote {
    'Global Quote': {
        '01. symbol': string;
        '02. open': string;
        '03. high': string;
        '04. low': string;
        '05. price': string;
        '06. volume': string;
        '07. latest trading day': string;
        '08. previous close': string;
        '09. change': string;
        '10. change percent': string;
    };
}

@Injectable()
export class StockApiService {
    private readonly logger = new Logger(StockApiService.name);
    private readonly finnhubClient: AxiosInstance;
    private readonly alphaVantageClient: AxiosInstance;
    private readonly finnhubKey: string;
    private readonly alphaVantageKey: string;
    private readonly useMockData: boolean;

    constructor(private configService: ConfigService) {
        this.finnhubKey = this.configService.get<string>('FINNHUB_API_KEY') || '';
        this.alphaVantageKey = this.configService.get<string>('ALPHA_VANTAGE_API_KEY') || '';

        // Check if we should use mock data
        this.useMockData = !this.finnhubKey || !this.alphaVantageKey;

        if (this.useMockData) {
            this.logger.warn('⚠️  API keys not configured. Using mock data. Add FINNHUB_API_KEY and ALPHA_VANTAGE_API_KEY to .env');
        } else {
            this.logger.log('✅ Real API keys configured - using Finnhub and Alpha Vantage');
        }

        this.finnhubClient = axios.create({
            baseURL: 'https://finnhub.io/api/v1',
            timeout: 10000,
        });

        this.alphaVantageClient = axios.create({
            baseURL: 'https://www.alphavantage.co/query',
            timeout: 10000,
        });
    }

    /**
     * Get real-time quote from Finnhub
     */
    async getQuote(ticker: string): Promise<any> {
        if (this.useMockData) {
            return this.getMockQuote(ticker);
        }

        try {
            const response = await this.finnhubClient.get<FinnhubQuote>('/quote', {
                params: {
                    symbol: ticker.toUpperCase(),
                    token: this.finnhubKey,
                },
            });

            const quote = response.data;

            // Get company profile for additional data
            const profileRes = await this.finnhubClient.get<FinnhubProfile>('/stock/profile2', {
                params: {
                    symbol: ticker.toUpperCase(),
                    token: this.finnhubKey,
                },
            });

            const profile = profileRes.data;

            return {
                symbol: ticker.toUpperCase(),
                name: profile.name || `${ticker.toUpperCase()} Inc`,
                price: quote.c,
                changesPercentage: ((quote.c - quote.pc) / quote.pc) * 100,
                change: quote.c - quote.pc,
                dayLow: quote.l,
                dayHigh: quote.h,
                open: quote.o,
                previousClose: quote.pc,
                marketCap: profile.marketCapitalization ? profile.marketCapitalization * 1000000 : 0,
                pe: 0, // Finnhub doesn't provide PE in basic profile
                timestamp: quote.t,
                sector: profile.finnhubIndustry || 'Unknown',
            };
        } catch (error: any) {
            this.logger.error(`Finnhub API error for ${ticker}: ${error.message}`);
            // Fallback to Alpha Vantage
            return this.getQuoteFromAlphaVantage(ticker);
        }
    }

    /**
     * Get company profile with sector information
     */
    async getCompanyProfile(ticker: string): Promise<any> {
        if (this.useMockData) {
            return this.getMockCompanyProfile(ticker);
        }

        try {
            const response = await this.finnhubClient.get<FinnhubProfile>('/stock/profile2', {
                params: {
                    symbol: ticker.toUpperCase(),
                    token: this.finnhubKey,
                },
            });

            const profile = response.data;

            return {
                symbol: ticker.toUpperCase(),
                name: profile.name,
                sector: profile.finnhubIndustry || 'Unknown',
                country: profile.country,
                marketCap: profile.marketCapitalization * 1000000,
                logo: profile.logo,
                weburl: profile.weburl,
            };
        } catch (error: any) {
            this.logger.error(`Failed to fetch company profile for ${ticker}: ${error.message}`);
            return this.getMockCompanyProfile(ticker);
        }
    }

    /**
     * Fallback to Alpha Vantage if Finnhub fails
     */
    private async getQuoteFromAlphaVantage(ticker: string): Promise<any> {
        try {
            const response = await this.alphaVantageClient.get<AlphaVantageQuote>('', {
                params: {
                    function: 'GLOBAL_QUOTE',
                    symbol: ticker.toUpperCase(),
                    apikey: this.alphaVantageKey,
                },
            });

            const quote = response.data['Global Quote'];
            if (!quote || !quote['05. price']) {
                throw new Error('No data from Alpha Vantage');
            }

            const price = parseFloat(quote['05. price']);
            const previousClose = parseFloat(quote['08. previous close']);
            const change = parseFloat(quote['09. change']);

            return {
                symbol: ticker.toUpperCase(),
                name: `${ticker.toUpperCase()} Inc`,
                price: price,
                changesPercentage: parseFloat(quote['10. change percent'].replace('%', '')),
                change: change,
                dayLow: parseFloat(quote['04. low']),
                dayHigh: parseFloat(quote['03. high']),
                open: parseFloat(quote['02. open']),
                previousClose: previousClose,
                marketCap: 0,
                pe: 0,
                timestamp: Date.now(),
                sector: 'Unknown',
            };
        } catch (error: any) {
            this.logger.error(`Alpha Vantage API error for ${ticker}: ${error.message}`);
            // Final fallback to mock data
            return this.getMockQuote(ticker);
        }
    }

    /**
     * Get market movers from Finnhub
     */
    async getMarketMovers(type: 'gainers' | 'losers' = 'gainers'): Promise<any[]> {
        if (this.useMockData) {
            return this.getMockMarketMovers(type);
        }

        try {
            // Finnhub doesn't have a direct gainers/losers endpoint
            // We'll use most active stocks and calculate changes
            const topSymbols = ['AAPL', 'MSFT', 'GOOGL', 'AMZN', 'NVDA', 'TSLA', 'META', 'AMD', 'INTC', 'NFLX'];
            const quotes = await Promise.all(
                topSymbols.map(symbol => this.getQuote(symbol).catch(() => null))
            );

            const validQuotes = quotes.filter(q => q !== null);

            // Sort by change percentage
            validQuotes.sort((a, b) => {
                return type === 'gainers'
                    ? b.changesPercentage - a.changesPercentage
                    : a.changesPercentage - b.changesPercentage;
            });

            return validQuotes.slice(0, 10).map(stock => ({
                symbol: stock.symbol,
                name: stock.name,
                price: stock.price,
                change: stock.changesPercentage,
            }));
        } catch (error: any) {
            this.logger.error(`Failed to fetch market movers: ${error.message}`);
            return this.getMockMarketMovers(type);
        }
    }

    /**
     * Validate ticker exists
     */
    async validateTicker(ticker: string): Promise<boolean> {
        if (this.useMockData) {
            const validTickers = ['AAPL', 'MSFT', 'GOOGL', 'AMZN', 'NVDA', 'TSLA', 'META', 'AMD', 'INTC', 'NFLX'];
            return validTickers.includes(ticker.toUpperCase());
        }

        try {
            const quote = await this.getQuote(ticker);
            return quote && quote.price > 0;
        } catch {
            return false;
        }
    }

    /**
     * Get batch quotes
     */
    async getBatchQuotes(tickers: string[]): Promise<any[]> {
        return Promise.all(tickers.map(ticker => this.getQuote(ticker)));
    }

    // Mock data methods (fallback)
    private getMockQuote(ticker: string): any {
        const mockData: Record<string, any> = {
            'AAPL': { symbol: 'AAPL', name: 'Apple Inc', price: 185.50, pe: 29.5, marketCap: 2900000000000, changesPercentage: 1.2, change: 2.20, sector: 'Technology' },
            'MSFT': { symbol: 'MSFT', name: 'Microsoft Corporation', price: 415.30, pe: 35.2, marketCap: 3100000000000, changesPercentage: 0.8, change: 3.30, sector: 'Technology' },
            'GOOGL': { symbol: 'GOOGL', name: 'Alphabet Inc', price: 142.80, pe: 24.8, marketCap: 1800000000000, changesPercentage: 0.5, change: 0.70, sector: 'Technology' },
            'AMZN': { symbol: 'AMZN', name: 'Amazon.com Inc', price: 178.90, pe: 48.5, marketCap: 1850000000000, changesPercentage: 1.5, change: 2.65, sector: 'Consumer Cyclical' },
            'NVDA': { symbol: 'NVDA', name: 'NVIDIA Corporation', price: 875.50, pe: 65.5, marketCap: 2150000000000, changesPercentage: 2.1, change: 18.00, sector: 'Technology' },
            'TSLA': { symbol: 'TSLA', name: 'Tesla Inc', price: 245.60, pe: 55.2, marketCap: 780000000000, changesPercentage: 1.8, change: 4.35, sector: 'Consumer Cyclical' },
            'META': { symbol: 'META', name: 'Meta Platforms Inc', price: 485.20, pe: 28.3, marketCap: 1250000000000, changesPercentage: 1.3, change: 6.25, sector: 'Technology' },
        };

        const mock = mockData[ticker.toUpperCase()] || {
            symbol: ticker.toUpperCase(),
            name: `${ticker.toUpperCase()} Inc`,
            price: 100 + Math.random() * 200,
            pe: 20 + Math.random() * 30,
            marketCap: 50000000000 + Math.random() * 500000000000,
            changesPercentage: (Math.random() - 0.5) * 5,
            change: (Math.random() - 0.5) * 10,
            sector: 'Unknown',
        };

        return {
            ...mock,
            dayLow: mock.price * 0.98,
            dayHigh: mock.price * 1.02,
            open: mock.price * 0.99,
            previousClose: mock.price - mock.change,
            timestamp: Date.now(),
        };
    }

    private getMockCompanyProfile(ticker: string): any {
        const sectorMap: Record<string, string> = {
            'AAPL': 'Technology',
            'MSFT': 'Technology',
            'GOOGL': 'Technology',
            'AMZN': 'Consumer Cyclical',
            'NVDA': 'Technology',
            'TSLA': 'Consumer Cyclical',
            'META': 'Technology',
            'AMD': 'Technology',
            'INTC': 'Technology',
            'JPM': 'Financial Services',
            'BAC': 'Financial Services',
            'JNJ': 'Healthcare',
            'PFE': 'Healthcare',
            'XOM': 'Energy',
            'CVX': 'Energy',
        };

        return {
            symbol: ticker.toUpperCase(),
            name: `${ticker.toUpperCase()} Inc`,
            sector: sectorMap[ticker.toUpperCase()] || 'Unknown',
            country: 'US',
            marketCap: 1000000000000,
            logo: '',
            weburl: '',
        };
    }

    private getMockMarketMovers(type: 'gainers' | 'losers'): any[] {
        const gainers = [
            { symbol: 'NVDA', name: 'NVIDIA Corporation', price: 875.50, change: 5.2 },
            { symbol: 'AMD', name: 'Advanced Micro Devices', price: 185.30, change: 4.8 },
            { symbol: 'TSLA', name: 'Tesla Inc', price: 245.60, change: 3.9 },
            { symbol: 'META', name: 'Meta Platforms Inc', price: 485.20, change: 3.5 },
            { symbol: 'GOOGL', name: 'Alphabet Inc', price: 142.80, change: 2.8 },
        ];

        const losers = [
            { symbol: 'INTC', name: 'Intel Corporation', price: 42.30, change: -4.2 },
            { symbol: 'PYPL', name: 'PayPal Holdings', price: 62.40, change: -3.8 },
            { symbol: 'SNAP', name: 'Snap Inc', price: 11.20, change: -3.5 },
            { symbol: 'UBER', name: 'Uber Technologies', price: 68.90, change: -2.9 },
            { symbol: 'LYFT', name: 'Lyft Inc', price: 14.50, change: -2.7 },
        ];

        return type === 'gainers' ? gainers : losers;
    }
}
