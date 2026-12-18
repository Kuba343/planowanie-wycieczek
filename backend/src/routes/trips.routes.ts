import { Router } from 'express';
import { authenticate } from '../middlewares/auth.middleware';
import {
  listTrips,
  getTrip,
  createTrip,
  updateTrip,
  deleteTrip,
  upsertDay,
  deleteDay,
  inviteParticipant,
  updateParticipant,
  removeParticipant,
} from '../controllers/trips.controller';

const router = Router();

router.use(authenticate);

router.get('/', listTrips);
router.get('/:id', getTrip);
router.post('/', createTrip);
router.patch('/:id', updateTrip);
router.delete('/:id', deleteTrip);

router.post('/:id/days', upsertDay);
router.delete('/:id/days/:dayId', deleteDay);

router.post('/:id/participants', inviteParticipant);
router.patch('/:id/participants/:userId', updateParticipant);
router.delete('/:id/participants/:userId', removeParticipant);

export default router;
