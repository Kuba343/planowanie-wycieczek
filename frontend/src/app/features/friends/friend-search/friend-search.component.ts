import { Component, EventEmitter, Input, Output, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Subject, catchError, of, switchMap } from 'rxjs';
import { FriendUser, FriendsService } from '../../../core/services/friends.service';

@Component({
  selector: 'app-friend-search',
  templateUrl: './friend-search.component.html',
  styleUrl: './friend-search.component.scss',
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