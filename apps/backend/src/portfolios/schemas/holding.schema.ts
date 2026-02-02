import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class Holding extends Document {
    @Prop({ required: true })
    ticker: string;

    @Prop({ required: true })
    quantity: number;

    @Prop({ required: true })
    averageBuyPrice: number;
}

export const HoldingSchema = SchemaFactory.createForClass(Holding);
