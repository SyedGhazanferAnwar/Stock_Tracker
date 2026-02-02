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

    // Optional: extended data for history
    @Prop({ type: Object })
    historicalData: any;
}

export const StockPriceSchema = SchemaFactory.createForClass(StockPrice);
