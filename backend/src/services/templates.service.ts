import prisma from '../config/db';

export const getAllTemplates = async (categoryId?: number) => {
  return prisma.tripTemplate.findMany({
    where: categoryId ? { categoryId } : undefined,
    include: {
      category: {
        select: { id: true, name: true },
      },
    },
    orderBy: { id: 'asc' },
  });
};

export const getAllCategories = async () => {
  return prisma.tripCategory.findMany({
    orderBy: { name: 'asc' },
  });
};

export const getTemplateById = async (id: number) => {
  return prisma.tripTemplate.findUnique({
    where: { id },
    include: {
      category: {
        select: { id: true, name: true },
      },
    },
  });
};