import prisma from '../config/db';
import { Prisma } from '@prisma/client';
import { z } from 'zod';
import {
  createTripSchema,
  updateTripSchema,
  upsertDaySchema,
  updateParticipantSchema,
} from '../schemas/trips.schema';

type CreateTripInput = z.infer<typeof createTripSchema>;
type UpdateTripInput = z.infer<typeof updateTripSchema>;
type UpsertDayInput = z.infer<typeof upsertDaySchema>;
type UpdateParticipantInput = z.infer<typeof updateParticipantSchema>;

const tripInclude = {
  category: true,
  organizer: { select: { id: true, username: true, email: true } },
  days: { orderBy: { dayNumber: 'asc' as const } },
  participants: {
    include: {
      user: { select: { id: true, username: true, email: true } },
    },
    orderBy: { invitedAt: 'asc' as const },
  },
};

export const getUserTrips = async (userId: number) => {
  return prisma.trip.findMany({
    where: {
      OR: [
        { organizerId: userId },
        { participants: { some: { userId } } },
      ],
    },
    include: tripInclude,
    orderBy: { startDate: 'asc' },
  });
};

export const getTripById = async (tripId: number, userId: number) => {
  const trip = await prisma.trip.findUnique({
    where: { id: tripId },
    include: tripInclude,
  });

  if (!trip) throw new Error('NOT_FOUND');

  const isMember =
    trip.organizerId === userId ||
    trip.participants.some((p) => p.userId === userId);

  if (!isMember) throw new Error('FORBIDDEN');

  return trip;
};

export const createTrip = async (organizerId: number, data: CreateTripInput) => {
  const { templateId, ...tripData } = data;

  let templateDays: { dayNumber: number; title: string; activities: Prisma.InputJsonValue }[] = [];

  if (templateId) {
    const template = await prisma.tripTemplate.findUnique({
      where: { id: templateId },
      include: { days: { orderBy: { dayNumber: 'asc' } } },
    });

    if (!template) throw new Error('TEMPLATE_NOT_FOUND');

    templateDays = template.days.map((d) => ({
      dayNumber: d.dayNumber,
      title: d.title,
      activities: d.activities as Prisma.InputJsonValue,
    }));
  }

  return prisma.trip.create({
    data: {
      ...tripData,
      organizerId,
      days: templateDays.length ? { create: templateDays } : undefined,
    },
    include: tripInclude,
  });
};

export const updateTrip = async (tripId: number, userId: number, data: UpdateTripInput) => {
  const trip = await prisma.trip.findUnique({ where: { id: tripId } });
  if (!trip) throw new Error('NOT_FOUND');
  if (trip.organizerId !== userId) throw new Error('FORBIDDEN');

  return prisma.trip.update({
    where: { id: tripId },
    data,
    include: tripInclude,
  });
};

export const deleteTrip = async (tripId: number, userId: number) => {
  const trip = await prisma.trip.findUnique({ where: { id: tripId } });
  if (!trip) throw new Error('NOT_FOUND');
  if (trip.organizerId !== userId) throw new Error('FORBIDDEN');

  await prisma.trip.delete({ where: { id: tripId } });
};

export const addOrUpdateDay = async (tripId: number, userId: number, data: UpsertDayInput) => {
  const trip = await prisma.trip.findUnique({ where: { id: tripId } });
  if (!trip) throw new Error('NOT_FOUND');
  if (trip.organizerId !== userId) throw new Error('FORBIDDEN');

  const existing = await prisma.tripDay.findFirst({
    where: { tripId, dayNumber: data.dayNumber },
  });

  if (existing) {
    return prisma.tripDay.update({
      where: { id: existing.id },
      data: {
        title: data.title,
        date: data.date ?? null,
        activities: data.activities as Prisma.InputJsonValue,
      },
    });
  }

  return prisma.tripDay.create({
    data: {
      tripId,
      dayNumber: data.dayNumber,
      title: data.title,
      date: data.date ?? null,
      activities: data.activities as Prisma.InputJsonValue,
    },
  });
};

export const deleteDay = async (tripId: number, dayId: number, userId: number) => {
  const trip = await prisma.trip.findUnique({ where: { id: tripId } });
  if (!trip) throw new Error('NOT_FOUND');
  if (trip.organizerId !== userId) throw new Error('FORBIDDEN');

  const day = await prisma.tripDay.findFirst({ where: { id: dayId, tripId } });
  if (!day) throw new Error('NOT_FOUND');

  await prisma.tripDay.delete({ where: { id: dayId } });
};

export const inviteParticipant = async (tripId: number, organizerId: number, targetUserId: number) => {
  const trip = await prisma.trip.findUnique({
    where: { id: tripId },
    include: { participants: true },
  });

  if (!trip) throw new Error('NOT_FOUND');
  if (trip.organizerId !== organizerId) throw new Error('FORBIDDEN');
  if (trip.organizerId === targetUserId) throw new Error('SELF_INVITE');
  if (trip.participants.some((p) => p.userId === targetUserId)) {
    throw new Error('ALREADY_PARTICIPANT');
  }
  if (trip.participants.length >= trip.maxParticipants) {
    throw new Error('TRIP_FULL');
  }

  return prisma.tripParticipant.create({
    data: { tripId, userId: targetUserId },
    include: {
      user: { select: { id: true, username: true, email: true } },
    },
  });
};

export const updateParticipant = async (
  tripId: number,
  targetUserId: number,
  actorId: number,
  data: UpdateParticipantInput
) => {
  const trip = await prisma.trip.findUnique({ where: { id: tripId } });
  if (!trip) throw new Error('NOT_FOUND');

  const isOrganizer = trip.organizerId === actorId;
  const isSelf = targetUserId === actorId;

  if (!isOrganizer && !isSelf) throw new Error('FORBIDDEN');

  const existing = await prisma.tripParticipant.findUnique({
    where: { tripId_userId: { tripId, userId: targetUserId } },
  });
  if (!existing) throw new Error('NOT_FOUND');

  // Tylko organizator może zmieniać status zaliczki
  const updateData: UpdateParticipantInput = isOrganizer
    ? data
    : { participationStatus: data.participationStatus };

  return prisma.tripParticipant.update({
    where: { tripId_userId: { tripId, userId: targetUserId } },
    data: updateData,
    include: {
      user: { select: { id: true, username: true, email: true } },
    },
  });
};

export const removeParticipant = async (tripId: number, targetUserId: number, actorId: number) => {
  const trip = await prisma.trip.findUnique({ where: { id: tripId } });
  if (!trip) throw new Error('NOT_FOUND');
  if (trip.organizerId !== actorId && targetUserId !== actorId) {
    throw new Error('FORBIDDEN');
  }

  await prisma.tripParticipant.delete({
    where: { tripId_userId: { tripId, userId: targetUserId } },
  });
};
