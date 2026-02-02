import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';
import { User } from '../../auth/schemas/user.schema';
import { Holding, HoldingSchema } from './holding.schema';

@Schema({ timestamps: true })
export class Portfolio extends Document {
    @Prop({ required: true })
    name: string;

    @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', required: true })
    userId: User;

    @Prop({ type: [HoldingSchema], default: [] })
    holdings: Holding[];
}

export const PortfolioSchema = SchemaFactory.createForClass(Portfolio);
