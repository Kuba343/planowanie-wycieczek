import prisma from '../config/db';

const templateRelations = {
  category: { select: { id: true, name: true } },
  days: {
    orderBy: { dayNumber: 'asc' as const },
    select: { id: true, dayNumber: true, title: true, activities: true },
  },
};

export const getAllTemplates = async (categoryId?: number) => {
  return prisma.tripTemplate.findMany({
    where: categoryId ? { categoryId } : undefined,
    include: templateRelations,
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
    include: templateRelations,
  });
};
