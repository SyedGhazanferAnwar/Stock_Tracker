import { Controller, Post, Body, UseGuards, Request } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { AiService } from './ai.service';

@Controller('ai')
@UseGuards(AuthGuard('jwt'))
export class AiController {
    constructor(private readonly aiService: AiService) { }

    @Post('analyze')
    async analyzePortfolio(@Request() req: any, @Body() portfolioData: any) {
        // In a real scenario, we might fetch the portfolio data from the DB here using the ID
        // For now, we accept the aggregated data from the client or another service method
        return {
            insight: await this.aiService.generatePortfolioInsights(portfolioData)
        };
    }
}
