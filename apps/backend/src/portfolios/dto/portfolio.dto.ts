import { IsNotEmpty, IsString, IsNumber, Min, IsArray, ValidateNested, IsOptional } from 'class-validator';
import { Type } from 'class-transformer';

export class CreatePortfolioDto {
    @IsNotEmpty()
    @IsString()
    name: string;
}

export class AddHoldingDto {
    @IsNotEmpty()
    @IsString()
    ticker: string;

    @IsNumber()
    @Min(0)
    quantity: number;

    @IsNumber()
    @Min(0)
    averageBuyPrice: number;
}

export class UpdatePortfolioDto {
    @IsOptional()
    @IsString()
    name?: string;
}
