import mongoose from 'mongoose';
import { env } from './env';

export async function connectDB() {
  try {
    mongoose.set('strictQuery', true);
    await mongoose.connect(env.MONGO_URI);
    console.log('[db] Connected to MongoDB');
  } catch (err) {
    console.error('[db] Mongo connection error:', err);
    process.exit(1);
  }
}
