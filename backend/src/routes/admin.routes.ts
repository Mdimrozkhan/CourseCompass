import { Router, Request, Response } from 'express';
import { requireAuth } from '../middleware/auth';

const router = Router();

router.get('/ping', (req: Request, res: Response) => {
  res.json({ ok: true, service: 'admin-backend' });
});

router.get('/secret', requireAuth, (req: Request, res: Response) => {
  res.json({ message: 'Welcome Admin!', user: req.user });
});

export default router;
