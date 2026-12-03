import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Subject, catchError, of, startWith, switchMap } from 'rxjs';
import { TemplatesService, TripCategory, TripTemplate } from '../../../core/services/templates.service';
import { TripCardComponent } from '../../../shared/components/trip-card/trip-card.component';

@Component({
  selector: 'app-templates-list',
  imports: [TripCardComponent],
  template: `
    <main>
      <h1>Szablony wycieczek</h1>
      <label for="category">Kategoria</label>
      <select id="category" #category (change)="selectCategory(category.value)">
        <option value="">Wszystkie kategorie</option>
        @for (item of categories(); track item.id) {
          <option [value]="item.id">{{ item.name }}</option>
        }
      </select>
      @if (loading()) {
        <p role="status">Pobieranie szablonów…</p>
      } @else if (error()) {
        <p role="alert">Nie udało się pobrać szablonów.</p>
        <button type="button" (click)="selectCategory(category.value)">Spróbuj ponownie</button>
      } @else {
        <div class="grid">
          @for (template of templates(); track template.id) {
            <app-trip-card [trip]="template" />
          } @empty {
            <p>Brak szablonów w wybranej kategorii.</p>
          }
        </div>
      }
    </main>
  `,
  styles: `
    main { max-width: 72rem; margin: auto; padding: 1.5rem; }
    select { margin-inline-start: 0.5rem; font: inherit; }
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 17rem), 1fr));
      gap: 1rem;
      margin-top: 1.25rem;
    }
  `,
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
