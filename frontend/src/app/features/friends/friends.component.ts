import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Observable, finalize } from 'rxjs';
import { FriendRequestAction, FriendsOverview, FriendsService } from '../../core/services/friends.service';
import { FriendRequestsComponent } from './friend-requests/friend-requests.component';
import { FriendSearchComponent } from './friend-search/friend-search.component';

@Component({
  selector: 'app-friends',
  imports: [FriendSearchComponent, FriendRequestsComponent],
  template: `
    <main>
      <h1>Znajomi</h1>
      @if (message()) {
        <p role="status">{{ message() }}</p>
      }
      @if (actionError()) {
        <p role="alert">{{ actionError() }}</p>
      }
      @if (loadError()) {
        <p role="alert">Nie udało się pobrać listy znajomych i zaproszeń.</p>
        <button type="button" (click)="loadOverview()">Spróbuj ponownie</button>
      }
      @if (loading()) {
        <p role="status">Pobieranie znajomych i zaproszeń…</p>
      }
      <app-friend-search [busy]="busy()" [unavailable]="unavailable()" (invite)="invite($event)" />
      @if (overview(); as data) {
        <app-friend-requests
          [incoming]="data.incomingRequests"
          [outgoing]="data.outgoingRequests"
          [busy]="busy()"
          (respond)="respond($event)"
        />
        <section>
          <h2>Lista znajomych</h2>
          <ul>
            @for (friend of data.friends; track friend.id) {
              <li>
                {{ friend.username }}
                <button type="button" [disabled]="busy()" (click)="remove(friend.id)">Usuń ze znajomych</button>
              </li>
            } @empty {
              <li>Brak znajomych na liście.</li>
            }
          </ul>
        </section>
      }
    </main>
  `,
  styles: `
    main { max-width: 60rem; margin: auto; padding: 1.5rem; }
    button { font: inherit; }
    li { margin-block: 0.5rem; }
    [role='alert'] { color: var(--color-danger); }
  `,
})
export class FriendsComponent {
  private readonly service = inject(FriendsService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly saving = signal(false);

  protected readonly overview = signal<FriendsOverview | null>(null);
  protected readonly loading = signal(false);
  protected readonly loadError = signal(false);
  protected readonly actionError = signal('');
  protected readonly message = signal('');
  protected readonly busy = computed(() => this.saving() || this.loading() || this.loadError());
  protected readonly unavailable = computed(() => {
    const data = this.overview();
    return new Set([
      ...(data?.friends.map((friend) => friend.id) ?? []),
      ...(data?.incomingRequests.map((request) => request.sender.id) ?? []),
      ...(data?.outgoingRequests.map((request) => request.receiver.id) ?? []),
    ]);
  });

  constructor() {
    this.loadOverview();
  }

  protected loadOverview() {
    this.loading.set(true);
    this.loadError.set(false);
    this.service
      .getOverview()
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.loading.set(false)),
      )
      .subscribe({
        next: (data) => this.overview.set(data),
        error: () => this.loadError.set(true),
      });
  }

  protected invite(id: number) {
    this.save(this.service.sendRequest(id), 'Wysłano zaproszenie.');
  }

  protected respond({ id, action }: { id: number; action: FriendRequestAction }) {
    const message = action === 'ACCEPT' ? 'Zaakceptowano zaproszenie.' : 'Odrzucono zaproszenie.';
    this.save(this.service.respondToRequest(id, action), message);
  }

  protected remove(id: number) {
    this.save(this.service.removeFriend(id), 'Usunięto użytkownika z listy znajomych.');
  }

  private save(request: Observable<unknown>, message: string) {
    if (this.busy()) return;

    this.saving.set(true);
    this.actionError.set('');
    this.message.set('');

    request
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.saving.set(false)),
      )
      .subscribe({
        next: () => {
          this.message.set(message);
          this.loadOverview();
        },
        error: (error: HttpErrorResponse) => {
          const message = error.error?.message;
          this.actionError.set(typeof message === 'string' ? message : 'Nie udało się wykonać operacji.');
          if (error.status === 404 || error.status === 409) this.loadOverview();
        },
      });
  }
}
