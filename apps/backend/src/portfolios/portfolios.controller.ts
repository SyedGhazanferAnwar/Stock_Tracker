import { Controller, Get, Post, Delete, Param, Body, UseGuards, Request, HttpException, HttpStatus } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { PortfoliosService } from './portfolios.service';
import { TickerValidationService } from '../prices/ticker-validation.service';

@Controller('portfolios')
@UseGuards(AuthGuard('jwt'))
export class PortfoliosController {
    constructor(
        private readonly portfoliosService: PortfoliosService,
        private readonly tickerValidationService: TickerValidationService,
    ) { }

    @Post()
    async create(@Body() body: { name: string }, @Request() req: any) {
        return this.portfoliosService.create(req.user.userId, { name: body.name });
    }

    @Get()
    async findAll(@Request() req: any) {
        return this.portfoliosService.findAll(req.user.userId);
    }

    @Get(':id')
    async findOne(@Param('id') id: string, @Request() req: any) {
        return this.portfoliosService.findOne(req.user.userId, id);
    }

    @Delete(':id')
    async remove(@Param('id') id: string, @Request() req: any) {
        await this.portfoliosService.delete(req.user.userId, id);
        return { message: 'Portfolio deleted successfully' };
    }

    @Post(':id/holdings')
    async addHolding(
        @Param('id') id: string,
        @Body() body: { ticker: string; quantity: number; averageBuyPrice: number },
    ) {
        // Validate ticker first
        const validation = await this.tickerValidationService.validateTicker(body.ticker);
        if (!validation.valid) {
            throw new HttpException(
                validation.error || `Invalid ticker: ${body.ticker}`,
                HttpStatus.BAD_REQUEST
            );
        }

        return this.portfoliosService.addHolding(
            id,
            body.ticker,
            body.quantity,
            body.averageBuyPrice
        );
    }

    @Delete(':id/holdings/:holdingId')
    async removeHolding(
        @Param('id') id: string,
        @Param('holdingId') holdingId: string,
        @Request() req: any,
    ) {
        return this.portfoliosService.removeHolding(req.user.userId, id, holdingId);
    }
}
