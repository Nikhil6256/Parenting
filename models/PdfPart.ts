import mongoose, { Schema, models, model } from 'mongoose';

/** A chapter PDF, cut into parts small enough for one upload request (the host allows 4.5 MB). */
export interface IPdfPart { file: string; n: number; data: Buffer }

const PdfPartSchema = new Schema<IPdfPart>({
  file: { type: String, required: true },
  n: { type: Number, required: true },
  data: { type: Buffer, required: true },
}, { timestamps: true });
PdfPartSchema.index({ file: 1, n: 1 }, { unique: true });

export default (models.PdfPart as mongoose.Model<IPdfPart>) || model<IPdfPart>('PdfPart', PdfPartSchema);
