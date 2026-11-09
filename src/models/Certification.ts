import mongoose, { Schema, type Model } from 'mongoose';
import type { PublicationStatus } from '@/types/portfolio';

export interface CertificationDocument {
  _id: mongoose.Types.ObjectId;
  seedKey?: string;
  title: string;
  issuer: string;
  dateDisplay?: string;
  imageUrl?: string;
  imagePublicId?: string;
  imageAlt?: string;
  verificationUrl?: string;
  displayOrder: number;
  status: PublicationStatus;
  createdAt: Date;
  updatedAt: Date;
}

const certificationSchema = new Schema<CertificationDocument>(
  {
    seedKey: { type: String, unique: true, sparse: true },
    title: { type: String, required: true, trim: true },
    issuer: { type: String, required: true, trim: true },
    dateDisplay: { type: String, trim: true, default: '' },
    imageUrl: { type: String, trim: true, default: '' },
    imagePublicId: { type: String, trim: true },
    imageAlt: { type: String, trim: true, default: '' },
    verificationUrl: { type: String, trim: true },
    displayOrder: { type: Number, required: true, default: 0 },
    status: {
      type: String,
      enum: ['published', 'draft'],
      default: 'published',
    },
  },
  { timestamps: true }
);

certificationSchema.index({ status: 1, displayOrder: 1 });

export const CertificationModel: Model<CertificationDocument> =
  (mongoose.models.Certification as Model<CertificationDocument>) ||
  mongoose.model<CertificationDocument>('Certification', certificationSchema);
