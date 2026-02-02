import { Controller, Get, Post, Body, Param, Delete, UseGuards, Request } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { PortfoliosService } from './portfolios.service';
import { CreatePortfolioDto, AddHoldingDto } from './dto/portfolio.dto';

@Controller('portfolios')
@UseGuards(AuthGuard('jwt'))
export class PortfoliosController {
    constructor(private readonly portfoliosService: PortfoliosService) { }

    @Post()
    create(@Request() req: any, @Body() createPortfolioDto: CreatePortfolioDto) {
        return this.portfoliosService.create(req.user.userId, createPortfolioDto);
    }

    @Get()
    findAll(@Request() req: any) {
        return this.portfoliosService.findAll(req.user.userId);
    }

    @Get(':id')
    findOne(@Request() req: any, @Param('id') id: string) {
        return this.portfoliosService.findOne(req.user.userId, id);
    }

    @Delete(':id')
    delete(@Request() req: any, @Param('id') id: string) {
        return this.portfoliosService.delete(req.user.userId, id);
    }

    @Post(':id/holdings')
    addHolding(@Request() req: any, @Param('id') id: string, @Body() addHoldingDto: AddHoldingDto) {
        return this.portfoliosService.addHolding(req.user.userId, id, addHoldingDto);
    }

    @Delete(':id/holdings/:holdingId')
    removeHolding(@Request() req: any, @Param('id') id: string, @Param('holdingId') holdingId: string) {
        return this.portfoliosService.removeHolding(req.user.userId, id, holdingId);
    }
}
