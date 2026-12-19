import mongoose, { Schema, type Model } from 'mongoose';

export interface InterestDocument {
  _id: mongoose.Types.ObjectId;
  seedKey?: string;
  title: string;
  iconName: string;
  iconColor?: string;
  displayOrder: number;
  visible: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const interestSchema = new Schema<InterestDocument>(
  {
    seedKey: { type: String, unique: true, sparse: true },
    title: { type: String, required: true, trim: true },
    iconName: { type: String, required: true, trim: true, default: 'code-slash-outline' },
    iconColor: { type: String, trim: true },
    displayOrder: { type: Number, required: true, default: 0 },
    visible: { type: Boolean, required: true, default: true },
  },
  { timestamps: true }
);

interestSchema.index({ visible: 1, displayOrder: 1 });

export const InterestModel: Model<InterestDocument> =
  (mongoose.models.Interest as Model<InterestDocument>) ||
  mongoose.model<InterestDocument>('Interest', interestSchema);
