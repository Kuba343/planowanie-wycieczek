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
      <header class="page-header">
        <div>
          <h1>Szablony wycieczek</h1>
          <p class="subtitle">Gotowe inspiracje i plany podróży do wykorzystania.</p>
        </div>

        <div class="filter-box">
          <label for="category">Kategoria</label>
          <select id="category" #category (change)="selectCategory(category.value)">
            <option value="">Wszystkie kategorie</option>
            @for (item of categories(); track item.id) {
              <option [value]="item.id">{{ item.name }}</option>
            }
          </select>
        </div>
      </header>

      @if (loading()) {
        <div class="state-box" role="status">Pobieranie szablonów…</div>
      } @else if (error()) {
        <div class="state-box error" role="alert">
          <p>Nie udało się pobrać szablonów.</p>
          <button type="button" (click)="selectCategory(category.value)">Spróbuj ponownie</button>
        </div>
      } @else {
        <div class="grid">
          @for (template of templates(); track template.id) {
            <app-trip-card [trip]="template" />
          } @empty {
            <div class="state-box">Brak szablonów w wybranej kategorii.</div>
          }
        </div>
      }
    </main>
  `,
  styles: `
    main { max-width: 74rem; margin: 0 auto; padding: 2rem 1.5rem; }
    .page-header {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: flex-end;
      gap: 1rem;
      margin-bottom: 1.75rem;
      padding-bottom: 1.25rem;
      border-bottom: 1px solid rgba(104, 76, 48, 0.16);
    }
    h1 { margin: 0; font-size: 1.85rem; color: var(--color-espresso); }
    .subtitle { margin: 0.3rem 0 0; color: var(--color-taupe); font-size: 0.95rem; }
    .filter-box { display: flex; flex-direction: column; gap: 0.35rem; min-width: 14rem; }
    label { font-size: 0.8rem; font-weight: 700; text-transform: uppercase; color: var(--color-bronze); }
    select {
      font: inherit;
      padding: 0.55rem 0.85rem;
      border-radius: 0.6rem;
      border: 1px solid rgba(104, 76, 48, 0.3);
      background: var(--bg-card);
      color: var(--color-espresso);
      cursor: pointer;
    }
    select:focus { outline: 2px solid var(--color-bronze); outline-offset: 1px; }
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(min(100%, 20rem), 1fr));
      gap: 1.35rem;
      align-items: start;
    }
    .state-box {
      background: var(--bg-card);
      border: 1px solid rgba(104, 76, 48, 0.15);
      border-radius: 0.85rem;
      padding: 2.5rem 1.5rem;
      text-align: center;
      color: var(--color-taupe);
    }
    .state-box.error { color: var(--color-danger); }
    .state-box button {
      margin-top: 0.75rem;
      font: inherit;
      font-weight: 600;
      padding: 0.5rem 1.1rem;
      border: none;
      border-radius: 0.55rem;
      background: var(--color-saddle);
      color: #fff;
      cursor: pointer;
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