import { Schema, model, Document } from 'mongoose';

export interface IAdmin extends Document {
  _id: import('mongoose').Types.ObjectId;
  email: string;
  passwordHash: string;
  role: 'admin';
  createdAt: Date;
  updatedAt: Date;
}

const AdminSchema = new Schema<IAdmin>(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ['admin'], default: 'admin', required: true }
  },
  { timestamps: true }
);

export const Admin = model<IAdmin>('Admin', AdminSchema);
