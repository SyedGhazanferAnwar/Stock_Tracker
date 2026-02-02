import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Portfolio } from './schemas/portfolio.schema';
import { CreatePortfolioDto, AddHoldingDto } from './dto/portfolio.dto';
import { PricesService } from '../prices/prices.service';

@Injectable()
export class PortfoliosService {
    constructor(
        @InjectModel(Portfolio.name) private portfolioModel: Model<Portfolio>,
        private readonly pricesService: PricesService,
    ) { }

    async create(userId: string, createPortfolioDto: CreatePortfolioDto): Promise<Portfolio> {
        return this.portfolioModel.create({ ...createPortfolioDto, userId: userId as any });
    }

    async findAll(userId: string): Promise<Portfolio[]> {
        return this.portfolioModel.find({ userId }).exec();
    }

    async findOne(userId: string, portfolioId: string): Promise<any> {
        const portfolio = await this.portfolioModel.findById(portfolioId);
        if (!portfolio) {
            throw new NotFoundException('Portfolio not found');
        }
        if (portfolio.userId.toString() !== userId) {
            throw new ForbiddenException('Access denied');
        }

        // Enrich holding with real-time price data
        const enrichedHoldings = await Promise.all(portfolio.holdings.map(async (holding: any) => {
            const priceData = await this.pricesService.getPrice(holding.ticker);
            const currentValue = priceData.price * holding.quantity;
            const projectedIncome = (priceData.dividendPerShare || 0) * holding.quantity;

            return {
                ...holding.toObject(),
                currentPrice: priceData.price,
                currentValue,
                dividendYield: priceData.dividendYield,
                dividendPerShare: priceData.dividendPerShare,
                peRatio: priceData.peRatio,
                marketCap: priceData.marketCap,
                projectedIncome
            };
        }));

        const totalValue = enrichedHoldings.reduce((sum, h) => sum + h.currentValue, 0);
        const totalProjectedIncome = enrichedHoldings.reduce((sum, h) => sum + h.projectedIncome, 0);
        const portfolioYield = totalValue > 0 ? (totalProjectedIncome / totalValue) * 100 : 0;

        return {
            ...portfolio.toObject(),
            holdings: enrichedHoldings,
            totalValue,
            totalProjectedIncome,
            portfolioYield
        };
    }

    async delete(userId: string, portfolioId: string): Promise<void> {
        const portfolio = await this.portfolioModel.findById(portfolioId);
        // Can't use findOne here easily because of return type, so manual check
        if (!portfolio) throw new NotFoundException('Portfolio not found');
        if (portfolio.userId.toString() !== userId) throw new ForbiddenException();
        await portfolio.deleteOne();
    }

    async addHolding(
        portfolioId: string,
        ticker: string,
        quantity: number,
        averageBuyPrice: number,
    ) {
        const portfolio = await this.portfolioModel.findById(portfolioId);
        if (!portfolio) {
            throw new Error('Portfolio not found');
        }

        // Check if this ticker already exists in the portfolio
        const existingHoldingIndex = portfolio.holdings.findIndex(
            (h) => h.ticker.toUpperCase() === ticker.toUpperCase()
        );

        if (existingHoldingIndex !== -1) {
            // Ticker exists - consolidate with weighted average
            const existingHolding = portfolio.holdings[existingHoldingIndex];

            // Calculate weighted average price
            const totalCost = (existingHolding.quantity * existingHolding.averageBuyPrice) +
                (quantity * averageBuyPrice);
            const totalQuantity = existingHolding.quantity + quantity;
            const newAveragePrice = totalCost / totalQuantity;

            // Update the existing holding
            portfolio.holdings[existingHoldingIndex].quantity = totalQuantity;
            portfolio.holdings[existingHoldingIndex].averageBuyPrice = newAveragePrice;

            await portfolio.save();
            return portfolio;
        } else {
            // New ticker - add as new holding
            portfolio.holdings.push({
                ticker: ticker.toUpperCase(),
                quantity,
                averageBuyPrice,
            } as any);

            await portfolio.save();
            return portfolio;
        }
    }
    async removeHolding(userId: string, portfolioId: string, holdingId: string): Promise<Portfolio> {
        const portfolio = await this.portfolioModel.findById(portfolioId);
        if (!portfolio) throw new NotFoundException('Portfolio not found');
        if (portfolio.userId.toString() !== userId) throw new ForbiddenException();

        portfolio.holdings = portfolio.holdings.filter(h => h._id.toString() !== holdingId);
        return portfolio.save();
    }
}
