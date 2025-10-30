import bcrypt from 'bcryptjs';
import { Admin } from '../models/Admin';

// Default credentials to match frontend placeholders
const DEFAULT_EMAIL = 'test@email.com';
const DEFAULT_PASSWORD = 'Admin@123';

export async function ensureDefaultAdmin() {
  const existing = await Admin.findOne({ email: DEFAULT_EMAIL });
  if (existing) return existing;

  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(DEFAULT_PASSWORD, salt);
  const admin = await Admin.create({ email: DEFAULT_EMAIL, passwordHash, role: 'admin' });
  console.log('[seed] Created default admin:', admin.email);
  return admin;
}
