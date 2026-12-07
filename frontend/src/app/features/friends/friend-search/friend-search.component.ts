import { Component, EventEmitter, Input, Output, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Subject, catchError, of, switchMap } from 'rxjs';
import { FriendUser, FriendsService } from '../../../core/services/friends.service';

@Component({
  selector: 'app-friend-search',
  template: `
    <section class="panel">
      <h2>Wyszukaj użytkowników</h2>
      <form (submit)="$event.preventDefault(); search(query.value)">
        <label class="sr-only" for="friend-query">Nazwa użytkownika lub e-mail</label>
        <input
          id="friend-query"
          type="search"
          placeholder="Wpisz nazwę użytkownika lub e-mail..."
          #query
        />
        <button type="submit" class="btn-primary">Szukaj</button>
      </form>

      @if (loading()) {
        <p class="status" role="status">Wyszukiwanie…</p>
      } @else if (error()) {
        <p class="status error" role="alert">Nie udało się wyszukać użytkowników.</p>
      } @else if (results(); as users) {
        <ul class="user-list">
          @for (user of users; track user.id) {
            <li>
              <div class="user-info">
                <strong>{{ user.username }}</strong>
                <span>{{ user.email }}</span>
              </div>
              @if (unavailable.has(user.id)) {
                <span class="pill">W znajomych / zaproszony</span>
              } @else {
                <button type="button" class="btn-invite" [disabled]="busy" (click)="invite.emit(user.id)">
                  + Zaproś
                </button>
              }
            </li>
          } @empty {
            <li class="empty">Nie znaleziono użytkowników pasujących do zapytania.</li>
          }
        </ul>
      }
    </section>
  `,
  styles: `
    .panel {
      background: var(--bg-card);
      border: 1px solid rgba(104, 76, 48, 0.16);
      border-radius: 1rem;
      padding: 1.35rem;
      box-shadow: 0 4px 14px rgba(20, 12, 7, 0.04);
    }
    h2 { margin: 0 0 1rem; font-size: 1.2rem; color: var(--color-espresso); }
    .sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0,0,0,0); }
    form { display: flex; gap: 0.5rem; }
    input {
      flex: 1;
      font: inherit;
      padding: 0.55rem 0.85rem;
      border-radius: 0.6rem;
      border: 1px solid rgba(104, 76, 48, 0.3);
      background: var(--bg-page);
      color: var(--color-espresso);
    }
    input:focus { outline: 2px solid var(--color-bronze); background: #fff; }
    button { font: inherit; font-weight: 600; border: none; border-radius: 0.6rem; cursor: pointer; }
    button:disabled { opacity: 0.6; cursor: not-allowed; }
    .btn-primary { background: var(--color-saddle); color: #fff; padding: 0.55rem 1.15rem; }
    .btn-primary:hover:not(:disabled) { background: var(--color-umber); }
    .status { margin: 0.9rem 0 0; font-size: 0.9rem; color: var(--color-taupe); }
    .status.error { color: var(--color-danger); }
    .user-list {
      list-style: none;
      padding: 0;
      margin: 1rem 0 0;
      display: flex;
      flex-direction: column;
      gap: 0.55rem;
    }
    .user-list li {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 0.75rem;
      padding: 0.65rem 0.85rem;
      border-radius: 0.65rem;
      background: var(--bg-page);
    }
    .user-info { display: flex; flex-direction: column; }
    .user-info strong { color: var(--color-espresso); font-size: 0.95rem; }
    .user-info span { color: var(--color-taupe); font-size: 0.8rem; }
    .pill {
      font-size: 0.78rem;
      font-weight: 600;
      color: var(--color-bronze);
      background: rgba(104, 76, 48, 0.12);
      padding: 0.3rem 0.65rem;
      border-radius: 999px;
    }
    .btn-invite { background: var(--color-bronze); color: #fff; padding: 0.4rem 0.85rem; font-size: 0.85rem; }
    .btn-invite:hover:not(:disabled) { background: var(--color-saddle); }
    .empty { color: var(--color-taupe); font-size: 0.9rem; justify-content: center; }
  `,
})
export class FriendSearchComponent {
  @Input({ required: true }) unavailable!: ReadonlySet<number>;
  @Input() busy = false;
  @Output() readonly invite = new EventEmitter<number>();

  protected readonly results = signal<FriendUser[] | undefined>(undefined);
  protected readonly loading = signal(false);
  protected readonly error = signal(false);

  private readonly service = inject(FriendsService);
  private readonly queries = new Subject<string>();

  constructor() {
    this.queries
      .pipe(
        switchMap((query) => {
          this.loading.set(Boolean(query));
          this.error.set(false);
          return query
            ? this.service.searchUsers(query).pipe(catchError(() => of(null)))
            : of(undefined);
        }),
        takeUntilDestroyed(),
      )
      .subscribe((results) => {
        this.error.set(results === null);
        this.results.set(results ?? undefined);
        this.loading.set(false);
      });
  }

  protected search(query: string) {
    this.queries.next(query.trim());
  }
}