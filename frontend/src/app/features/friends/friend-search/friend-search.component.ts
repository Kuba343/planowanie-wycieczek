import { Component, EventEmitter, Input, Output, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Subject, catchError, of, switchMap } from 'rxjs';
import { FriendUser, FriendsService } from '../../../core/services/friends.service';

@Component({
  selector: 'app-friend-search',
  template: `
    <section>
      <h2>Wyszukaj użytkowników</h2>
      <form (submit)="$event.preventDefault(); search(query.value)">
        <label for="friend-query">Nazwa użytkownika lub e-mail</label>
        <input id="friend-query" type="search" #query />
        <button type="submit">Szukaj</button>
      </form>
      @if (loading()) {
        <p role="status">Wyszukiwanie…</p>
      } @else if (error()) {
        <p role="alert">Nie udało się wyszukać użytkowników.</p>
      } @else if (results(); as users) {
        <ul>
          @for (user of users; track user.id) {
            <li>
              {{ user.username }}
              @if (unavailable.has(user.id)) {
                <small>Na liście znajomych lub zaproszeń</small>
              } @else {
                <button type="button" [disabled]="busy" (click)="invite.emit(user.id)">Zaproś</button>
              }
            </li>
          } @empty {
            <li>Nie znaleziono użytkowników.</li>
          }
        </ul>
      }
    </section>
  `,
  styles: `
    form { display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem; }
    input, button { font: inherit; }
    li { margin-block: 0.5rem; }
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
