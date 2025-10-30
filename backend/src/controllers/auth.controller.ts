import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { Admin } from '../models/Admin';
import { signToken } from '../utils/jwt';
import { z } from 'zod';

const signupSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8)
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1)
});

export async function adminSignup(req: Request, res: Response) {
  try {
    const { email, password } = signupSchema.parse(req.body);

    const existing = await Admin.findOne({ email });
    if (existing) {
      return res.status(409).json({ message: 'Admin already exists' });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const admin = await Admin.create({ email, passwordHash, role: 'admin' });

    const token = signToken({ id: admin._id.toString(), role: 'admin' });
    return res.status(201).json({ token, admin: { id: admin._id, email: admin.email } });
  } catch (err: any) {
    if (err?.issues) {
      return res.status(400).json({ message: 'Invalid input', details: err.issues });
    }
    return res.status(500).json({ message: 'Internal server error' });
  }
}

export async function adminLogin(req: Request, res: Response) {
  try {
    const { email, password } = loginSchema.parse(req.body);

    const admin = await Admin.findOne({ email });
    if (!admin) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const ok = await bcrypt.compare(password, admin.passwordHash);
    if (!ok) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = signToken({ id: admin._id.toString(), role: 'admin' });
    return res.status(200).json({ token, admin: { id: admin._id, email: admin.email } });
  } catch (err: any) {
    if (err?.issues) {
      return res.status(400).json({ message: 'Invalid input', details: err.issues });
    }
    return res.status(500).json({ message: 'Internal server error' });
  }
}
