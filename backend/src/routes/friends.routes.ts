import { Router } from 'express';
import { authenticate } from '../middlewares/auth.middleware';
import {
  search,
  getOverview,
  createRequest,
  handleRequest,
  deleteFriend,
} from '../controllers/friends.controller';

const router = Router();

router.use(authenticate);

router.get('/', getOverview);
router.get('/search', search);
router.post('/requests', createRequest);
router.patch('/requests/:id', handleRequest);
router.delete('/:friendId', deleteFriend);

export default router;