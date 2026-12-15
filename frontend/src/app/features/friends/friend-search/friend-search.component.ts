import { Component, effect, inject, input, output, signal } from '@angular/core';
import { FriendUser, FriendsService } from '../../../core/services/friends.service';

@Component({
  selector: 'app-friend-search',
  templateUrl: './friend-search.component.html',
  styleUrl: './friend-search.component.scss',
})
export class FriendSearchComponent {
  readonly unavailable = input.required<ReadonlySet<number>>();
  readonly busy = input(false);
  readonly invite = output<number>();

  protected readonly results = signal<FriendUser[] | undefined>(undefined);
  protected readonly loading = signal(false);
  protected readonly error = signal(false);

  private readonly service = inject(FriendsService);
  private readonly query = signal('');
  private readonly searchTrigger = signal(0);

  constructor() {
    effect((onCleanup) => {
      const q = this.query();
      this.searchTrigger();

      if (!q) {
        this.results.set(undefined);
        this.loading.set(false);
        this.error.set(false);
        return;
      }

      this.loading.set(true);
      this.error.set(false);

      const sub = this.service.searchUsers(q).subscribe({
        next: (users) => {
          this.results.set(users);
          this.loading.set(false);
        },
        error: () => {
          this.error.set(true);
          this.results.set(undefined);
          this.loading.set(false);
        },
      });

      onCleanup(() => sub.unsubscribe());
    });
  }

  protected search(rawQuery: string) {
    this.query.set(rawQuery.trim());
    this.searchTrigger.update((n) => n + 1);
  }
}