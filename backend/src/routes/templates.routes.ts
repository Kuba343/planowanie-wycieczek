import { Router } from 'express';
import { authenticate } from '../middlewares/auth.middleware';
import { getTemplates, getTemplateDetails } from '../controllers/templates.controller';

const router = Router();

router.use(authenticate);

router.get('/', getTemplates);
router.get('/:id', getTemplateDetails);

export default router;