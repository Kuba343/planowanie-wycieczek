import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Subject, catchError, of, startWith, switchMap } from 'rxjs';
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

  private readonly service = inject(TemplatesService);
  private readonly categoryChanges = new Subject<number | undefined>();

  constructor() {
    this.categoryChanges
      .pipe(
        startWith(undefined),
        switchMap((categoryId) => {
          this.loading.set(true);
          this.error.set(false);
          return this.service.getTemplates(categoryId).pipe(catchError(() => of(null)));
        }),
        takeUntilDestroyed(),
      )
      .subscribe((response) => {
        if (response) {
          this.categories.set(response.categories);
          this.templates.set(response.templates);
        }
        this.error.set(response === null);
        this.loading.set(false);
      });
  }

  protected selectCategory(value: string) {
    this.categoryChanges.next(value ? Number(value) : undefined);
  }
}