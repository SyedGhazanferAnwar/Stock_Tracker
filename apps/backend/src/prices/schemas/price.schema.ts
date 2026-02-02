import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class StockPrice extends Document {
    @Prop({ required: true, index: true })
    ticker: string;

    @Prop({ required: true })
    price: number;

    @Prop({ required: true })
    timestamp: Date;

    @Prop({ required: false })
    dividendYield: number; // Percentage, e.g. 1.5

    @Prop({ required: false })
    dividendPerShare: number; // Currency, e.g. 2.50

    @Prop({ required: false })
    peRatio: number; // e.g. 25.5

    @Prop({ required: false })
    marketCap: number; // e.g. 2500000000000

    // Optional: extended data for history
    @Prop({ type: Object })
    historicalData: any;
}

export const StockPriceSchema = SchemaFactory.createForClass(StockPrice);
