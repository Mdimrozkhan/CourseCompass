import { Router } from 'express';
import multer from 'multer';
import { uploadCourses, getCourseById, searchCourses } from '../controllers/course.controller';

const router = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

router.post('/upload', upload.single('file'), uploadCourses);
router.get('/search', searchCourses);
router.get('/:id', getCourseById);

export default router;
