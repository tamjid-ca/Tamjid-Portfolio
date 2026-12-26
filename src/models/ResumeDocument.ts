import mongoose, { Schema, type Model } from 'mongoose';
import type { ResumeDocumentType } from '@/types/portfolio';

export interface ResumeDocumentItem {
  _id: mongoose.Types.ObjectId;
  seedKey?: string;
  title: string;
  description: string;
  documentType?: ResumeDocumentType;
  content?: string;
  fileUrl: string;
  filePublicId?: string;
  downloadUrl?: string;
  iconName: string;
  displayOrder: number;
  visible: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const resumeDocumentSchema = new Schema<ResumeDocumentItem>(
  {
    seedKey: { type: String, unique: true, sparse: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    documentType: {
      type: String,
      enum: ['resume', 'cover-letter', 'link'],
      default: 'link',
    },
    content: { type: String, trim: true, default: '' },
    fileUrl: { type: String, trim: true, default: '' },
    filePublicId: { type: String, trim: true },
    downloadUrl: { type: String, trim: true },
    iconName: { type: String, trim: true, default: 'document-text-outline' },
    displayOrder: { type: Number, required: true, default: 0 },
    visible: { type: Boolean, required: true, default: true },
  },
  { timestamps: true }
);

resumeDocumentSchema.index({ visible: 1, displayOrder: 1 });

export const ResumeDocumentModel: Model<ResumeDocumentItem> =
  (mongoose.models.ResumeDocument as Model<ResumeDocumentItem>) ||
  mongoose.model<ResumeDocumentItem>('ResumeDocument', resumeDocumentSchema);
