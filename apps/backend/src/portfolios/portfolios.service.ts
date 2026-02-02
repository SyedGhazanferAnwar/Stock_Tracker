import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Portfolio } from './schemas/portfolio.schema';
import { CreatePortfolioDto, AddHoldingDto } from './dto/portfolio.dto';

@Injectable()
export class PortfoliosService {
    constructor(
        @InjectModel(Portfolio.name) private portfolioModel: Model<Portfolio>,
    ) { }

    async create(userId: string, createPortfolioDto: CreatePortfolioDto): Promise<Portfolio> {
        return this.portfolioModel.create({ ...createPortfolioDto, userId: userId as any });
    }

    async findAll(userId: string): Promise<Portfolio[]> {
        return this.portfolioModel.find({ userId }).exec();
    }

    async findOne(userId: string, portfolioId: string): Promise<Portfolio> {
        const portfolio = await this.portfolioModel.findById(portfolioId);
        if (!portfolio) {
            throw new NotFoundException('Portfolio not found');
        }
        if (portfolio.userId.toString() !== userId) {
            throw new ForbiddenException('Access denied');
        }
        return portfolio;
    }

    async delete(userId: string, portfolioId: string): Promise<void> {
        const portfolio = await this.findOne(userId, portfolioId);
        await portfolio.deleteOne();
    }

    async addHolding(userId: string, portfolioId: string, holdingDto: AddHoldingDto): Promise<Portfolio> {
        const portfolio = await this.findOne(userId, portfolioId);
        portfolio.holdings.push(holdingDto as any);
        return portfolio.save();
    }

    async removeHolding(userId: string, portfolioId: string, holdingId: string): Promise<Portfolio> {
        const portfolio = await this.findOne(userId, portfolioId);
        portfolio.holdings = portfolio.holdings.filter(h => h._id.toString() !== holdingId);
        return portfolio.save();
    }
}
