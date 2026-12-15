import { Component, effect, inject, signal } from '@angular/core';
import { TemplatesService, TripCategory, TripTemplate } from '../../../core/services/templates.service';
import { TripCardComponent } from '../../../shared/components/trip-card/trip-card.component';

@Component({
  selector: 'app-templates-list',
  imports: [TripCardComponent],
  templateUrl: './templates-list.component.html',
  styleUrl: './templates-list.component.scss',
})
export class TemplatesListComponent {
  protected readonly categories = signal<TripCategory[]>([]);
  protected readonly templates = signal<TripTemplate[]>([]);
  protected readonly loading = signal(true);
  protected readonly error = signal(false);
  protected readonly selectedCategoryId = signal<number | undefined>(undefined);

  private readonly service = inject(TemplatesService);

  constructor() {
    effect((onCleanup) => {
      const categoryId = this.selectedCategoryId();
      this.loading.set(true);
      this.error.set(false);

      const sub = this.service.getTemplates(categoryId).subscribe({
        next: (response) => {
          this.categories.set(response.categories);
          this.templates.set(response.templates);
          this.loading.set(false);
        },
        error: () => {
          this.error.set(true);
          this.loading.set(false);
        },
      });

      onCleanup(() => sub.unsubscribe());
    });
  }

  protected selectCategory(value: string) {
    this.selectedCategoryId.set(value ? Number(value) : undefined);
  }
}