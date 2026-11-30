import prisma from '../config/db';

export const searchUsers = async (query: string, currentUserId: number) => {
  if (!query.trim()) return [];

  return prisma.user.findMany({
    where: {
      AND: [
        { id: { not: currentUserId } },
        {
          OR: [
            { username: { contains: query, mode: 'insensitive' } },
            { email: { contains: query, mode: 'insensitive' } },
          ],
        },
      ],
    },
    select: {
      id: true,
      username: true,
      email: true,
    },
    take: 10,
  });
};

export const getFriendsAndRequests = async (userId: number) => {
  const relations = await prisma.friendRequest.findMany({
    where: {
      OR: [{ senderId: userId }, { receiverId: userId }],
    },
    include: {
      sender: { select: { id: true, username: true, email: true } },
      receiver: { select: { id: true, username: true, email: true } },
    },
    orderBy: { createdAt: 'desc' },
  });

  const friends = relations
    .filter((r) => r.status === 'ACCEPTED')
    .map((r) => (r.senderId === userId ? r.receiver : r.sender));

  const incomingRequests = relations.filter(
    (r) => r.status === 'PENDING' && r.receiverId === userId
  );

  const outgoingRequests = relations.filter(
    (r) => r.status === 'PENDING' && r.senderId === userId
  );

  return { friends, incomingRequests, outgoingRequests };
};

export const sendRequest = async (senderId: number, receiverId: number) => {
  if (senderId === receiverId) {
    throw new Error('SELF_REQUEST');
  }

  const existing = await prisma.friendRequest.findFirst({
    where: {
      OR: [
        { senderId, receiverId },
        { senderId: receiverId, receiverId: senderId },
      ],
    },
  });

  if (existing) {
    throw new Error('ALREADY_EXISTS');
  }

  return prisma.friendRequest.create({
    data: {
      senderId,
      receiverId,
      status: 'PENDING',
    },
    include: {
      receiver: { select: { id: true, username: true, email: true } },
    },
  });
};

export const respondToRequest = async (
  requestId: number,
  userId: number,
  action: 'ACCEPT' | 'REJECT'
) => {
  const request = await prisma.friendRequest.findUnique({
    where: { id: requestId },
  });

  if (!request || request.receiverId !== userId || request.status !== 'PENDING') {
    throw new Error('NOT_FOUND_OR_FORBIDDEN');
  }

  if (action === 'REJECT') {
    await prisma.friendRequest.delete({ where: { id: requestId } });
    return { deleted: true };
  }

  return prisma.friendRequest.update({
    where: { id: requestId },
    data: { status: 'ACCEPTED' },
  });
};

export const removeFriend = async (userId: number, friendId: number) => {
  const relation = await prisma.friendRequest.findFirst({
    where: {
      status: 'ACCEPTED',
      OR: [
        { senderId: userId, receiverId: friendId },
        { senderId: friendId, receiverId: userId },
      ],
    },
  });

  if (!relation) {
    throw new Error('NOT_FOUND');
  }

  await prisma.friendRequest.delete({ where: { id: relation.id } });
};