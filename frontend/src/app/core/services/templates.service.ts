import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import type { TripCardData } from '../../shared/components/trip-card/trip-card.component';

export interface TripCategory {
  id: number;
  name: string;
}

export interface TripTemplate extends TripCardData {
  id: number;
  targetGroup: string;
  imageUrl: string | null;
  category: TripCategory;
}

interface TemplatesResponse {
  templates: TripTemplate[];
  categories: TripCategory[];
}

@Injectable({ providedIn: 'root' })
export class TemplatesService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'http://localhost:3000/api/templates';

  getTemplates(categoryId?: number) {
    return this.http.get<TemplatesResponse>(this.apiUrl, {
      params: categoryId === undefined ? {} : { categoryId },
    });
  }
}
