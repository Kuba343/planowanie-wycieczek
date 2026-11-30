import { Request, Response } from 'express';
import * as templatesService from '../services/templates.service';

export const getTemplates = async (req: Request, res: Response) => {
  try {
    const categoryIdParam = req.query.categoryId;
    const categoryId = categoryIdParam ? Number(categoryIdParam) : undefined;

    if (categoryIdParam && Number.isNaN(categoryId)) {
      return res.status(400).json({ message: 'Nieprawidłowy identyfikator kategorii' });
    }

    const [templates, categories] = await Promise.all([
      templatesService.getAllTemplates(categoryId),
      templatesService.getAllCategories(),
    ]);

    return res.json({ templates, categories });
  } catch (error) {
    console.error('Błąd pobierania szablonów:', error);
    return res.status(500).json({ message: 'Wystąpił błąd serwera podczas pobierania szablonów' });
  }
};

export const getTemplateDetails = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) {
      return res.status(400).json({ message: 'Nieprawidłowe ID szablonu' });
    }

    const template = await templatesService.getTemplateById(id);
    if (!template) {
      return res.status(404).json({ message: 'Nie znaleziono szablonu' });
    }

    return res.json(template);
  } catch (error) {
    console.error('Błąd pobierania szczegółów szablonu:', error);
    return res.status(500).json({ message: 'Wystąpił błąd serwera' });
  }
};