import { Request, Response } from 'express';
import * as friendsService from '../services/friends.service';
import {
  sendFriendRequestSchema,
  respondFriendRequestSchema,
} from '../schemas/friends.schema';

export const search = async (req: Request, res: Response) => {
  try {
    const query = String(req.query.q || '');
    const userId = req.user!.userId;

    const users = await friendsService.searchUsers(query, userId);
    return res.json(users);
  } catch (error) {
    console.error('Błąd wyszukiwania użytkowników:', error);
    return res.status(500).json({ message: 'Błąd serwera podczas wyszukiwania' });
  }
};

export const getOverview = async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;
    const data = await friendsService.getFriendsAndRequests(userId);
    return res.json(data);
  } catch (error) {
    console.error('Błąd pobierania znajomych:', error);
    return res.status(500).json({ message: 'Błąd serwera podczas pobierania listy znajomych' });
  }
};

export const createRequest = async (req: Request, res: Response) => {
  try {
    const parsed = sendFriendRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: parsed.error.issues[0].message });
    }

    const senderId = req.user!.userId;
    const request = await friendsService.sendRequest(senderId, parsed.data.receiverId);
    return res.status(201).json(request);
  } catch (error: any) {
    if (error.message === 'SELF_REQUEST') {
      return res.status(400).json({ message: 'Nie możesz zaprosić samego siebie' });
    }
    if (error.message === 'ALREADY_EXISTS') {
      return res.status(409).json({ message: 'Zaproszenie już istnieje lub jesteście już znajomymi' });
    }
    console.error('Błąd wysyłania zaproszenia:', error);
    return res.status(500).json({ message: 'Błąd serwera' });
  }
};

export const handleRequest = async (req: Request, res: Response) => {
  try {
    const requestId = Number(req.params.id);
    if (Number.isNaN(requestId)) {
      return res.status(400).json({ message: 'Nieprawidłowe ID zaproszenia' });
    }

    const parsed = respondFriendRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: 'Nieprawidłowa akcja' });
    }

    const userId = req.user!.userId;
    const result = await friendsService.respondToRequest(requestId, userId, parsed.data.action);
    return res.json(result);
  } catch (error: any) {
    if (error.message === 'NOT_FOUND_OR_FORBIDDEN') {
      return res.status(404).json({ message: 'Nie znaleziono oczekującego zaproszenia' });
    }
    console.error('Błąd obsługi zaproszenia:', error);
    return res.status(500).json({ message: 'Błąd serwera' });
  }
};

export const deleteFriend = async (req: Request, res: Response) => {
  try {
    const friendId = Number(req.params.friendId);
    if (Number.isNaN(friendId)) {
      return res.status(400).json({ message: 'Nieprawidłowe ID znajomego' });
    }

    const userId = req.user!.userId;
    await friendsService.removeFriend(userId, friendId);
    return res.status(204).send();
  } catch (error: any) {
    if (error.message === 'NOT_FOUND') {
      return res.status(404).json({ message: 'Relacja nie istnieje' });
    }
    console.error('Błąd usuwania znajomego:', error);
    return res.status(500).json({ message: 'Błąd serwera' });
  }
};