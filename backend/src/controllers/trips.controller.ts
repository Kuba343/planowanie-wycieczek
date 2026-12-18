import { Request, Response } from 'express';
import * as tripsService from '../services/trips.service';
import {
  createTripSchema,
  updateTripSchema,
  upsertDaySchema,
  inviteParticipantSchema,
  updateParticipantSchema,
} from '../schemas/trips.schema';

const getUserId = (req: Request): number => {
  return (req as Request & { user: { id: number } }).user.id;
};

const handleError = (res: Response, err: unknown) => {
  const message = err instanceof Error ? err.message : '';
  switch (message) {
    case 'NOT_FOUND':
    case 'TEMPLATE_NOT_FOUND':
      return res.status(404).json({ message: 'Nie znaleziono zasobu.' });
    case 'FORBIDDEN':
      return res.status(403).json({ message: 'Brak uprawnień.' });
    case 'ALREADY_PARTICIPANT':
      return res.status(409).json({ message: 'Użytkownik jest już uczestnikiem tej wycieczki.' });
    case 'SELF_INVITE':
      return res.status(400).json({ message: 'Nie możesz zaprosić samego siebie.' });
    case 'TRIP_FULL':
      return res.status(400).json({ message: 'Osiągnięto maksymalną liczbę uczestników.' });
    default:
      return res.status(500).json({ message: 'Błąd serwera.' });
  }
};

export const listTrips = async (req: Request, res: Response) => {
  try {
    const trips = await tripsService.getUserTrips(getUserId(req));
    return res.json(trips);
  } catch (err) {
    return handleError(res, err);
  }
};

export const getTrip = async (req: Request, res: Response) => {
  try {
    const trip = await tripsService.getTripById(Number(req.params.id), getUserId(req));
    return res.json(trip);
  } catch (err) {
    return handleError(res, err);
  }
};

export const createTrip = async (req: Request, res: Response) => {
  const parsed = createTripSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: 'Nieprawidłowe dane wycieczki.', errors: parsed.error.flatten() });
  }

  try {
    const trip = await tripsService.createTrip(getUserId(req), parsed.data);
    return res.status(201).json(trip);
  } catch (err) {
    return handleError(res, err);
  }
};

export const updateTrip = async (req: Request, res: Response) => {
  const parsed = updateTripSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: 'Nieprawidłowe dane aktualizacji.', errors: parsed.error.flatten() });
  }

  try {
    const trip = await tripsService.updateTrip(Number(req.params.id), getUserId(req), parsed.data);
    return res.json(trip);
  } catch (err) {
    return handleError(res, err);
  }
};

export const deleteTrip = async (req: Request, res: Response) => {
  try {
    await tripsService.deleteTrip(Number(req.params.id), getUserId(req));
    return res.status(204).send();
  } catch (err) {
    return handleError(res, err);
  }
};

export const upsertDay = async (req: Request, res: Response) => {
  const parsed = upsertDaySchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: 'Nieprawidłowe dane dnia.', errors: parsed.error.flatten() });
  }

  try {
    const day = await tripsService.addOrUpdateDay(Number(req.params.id), getUserId(req), parsed.data);
    return res.status(201).json(day);
  } catch (err) {
    return handleError(res, err);
  }
};

export const deleteDay = async (req: Request, res: Response) => {
  try {
    await tripsService.deleteDay(Number(req.params.id), Number(req.params.dayId), getUserId(req));
    return res.status(204).send();
  } catch (err) {
    return handleError(res, err);
  }
};

export const inviteParticipant = async (req: Request, res: Response) => {
  const parsed = inviteParticipantSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: 'Nieprawidłowe dane uczestnika.', errors: parsed.error.flatten() });
  }

  try {
    const participant = await tripsService.inviteParticipant(
      Number(req.params.id),
      getUserId(req),
      parsed.data.userId
    );
    return res.status(201).json(participant);
  } catch (err) {
    return handleError(res, err);
  }
};

export const updateParticipant = async (req: Request, res: Response) => {
  const parsed = updateParticipantSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: 'Nieprawidłowe dane statusu.', errors: parsed.error.flatten() });
  }

  try {
    const participant = await tripsService.updateParticipant(
      Number(req.params.id),
      Number(req.params.userId),
      getUserId(req),
      parsed.data
    );
    return res.json(participant);
  } catch (err) {
    return handleError(res, err);
  }
};

export const removeParticipant = async (req: Request, res: Response) => {
  try {
    await tripsService.removeParticipant(Number(req.params.id), Number(req.params.userId), getUserId(req));
    return res.status(204).send();
  } catch (err) {
    return handleError(res, err);
  }
};
