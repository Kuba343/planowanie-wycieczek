import { Component, OnInit, computed, inject, signal } from '@angular/core';
import {
  FriendRequest,
  FriendRequestAction,
  FriendUser,
  FriendsService,
} from '../../core/services/friends.service';
import { FriendRequestsComponent } from './friend-requests/friend-requests.component';
import { FriendSearchComponent } from './friend-search/friend-search.component';

@Component({
  selector: 'app-friends',
  imports: [FriendSearchComponent, FriendRequestsComponent],
  template: `
    <main>
      <header class="page-header">
        <div>
          <h1>Znajomi</h1>
          <p class="subtitle">Zarządzaj swoją ekipą podróżniczą i zaproszeniami.</p>
        </div>
      </header>

      @if (error()) {
        <div class="alert error" role="alert">
          <span>{{ error() }}</span>
          <button type="button" (click)="loadOverview()">Odśwież</button>
        </div>
      }

      <div class="top-grid">
        <app-friend-search
          [unavailable]="unavailableIds()"
          [busy]="busy()"
          (invite)="sendInvite($event)"
        />

        <app-friend-requests
          [incoming]="incomingRequests()"
          [outgoing]="outgoingRequests()"
          [busy]="busy()"
          (respond)="respondToRequest($event)"
        />
      </div>

      <section class="panel friends-section">
        <div class="section-header">
          <h2>Lista znajomych ({{ friends().length }})</h2>
        </div>

        @if (loading()) {
          <p class="state-msg" role="status">Ładowanie listy znajomych…</p>
        } @else {
          <ul class="friends-grid">
            @for (friend of friends(); track friend.id) {
              <li>
                <div class="user-info">
                  <div class="avatar">{{ friend.username.charAt(0).toUpperCase() }}</div>
                  <div class="details">
                    <strong>{{ friend.username }}</strong>
                    <span>{{ friend.email }}</span>
                  </div>
                </div>

                <button
                  type="button"
                  class="btn-remove"
                  [disabled]="busy()"
                  (click)="removeFriend(friend.id)"
                >
                  Usuń ze znajomych
                </button>
              </li>
            } @empty {
              <li class="empty">Brak znajomych na liście. Skorzystaj z wyszukiwarki powyżej, aby kogoś dodać.</li>
            }
          </ul>
        }
      </section>
    </main>
  `,
  styles: `
    main { max-width: 74rem; margin: 0 auto; padding: 2rem 1.5rem; }
    .page-header {
      margin-bottom: 1.75rem;
      padding-bottom: 1.25rem;
      border-bottom: 1px solid rgba(104, 76, 48, 0.16);
    }
    h1 { margin: 0; font-size: 1.85rem; color: var(--color-espresso); }
    .subtitle { margin: 0.3rem 0 0; color: var(--color-taupe); font-size: 0.95rem; }

    .alert {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0.85rem 1.1rem;
      border-radius: 0.75rem;
      margin-bottom: 1.25rem;
      font-size: 0.9rem;
    }
    .alert.error {
      background: rgba(158, 42, 43, 0.1);
      border: 1px solid rgba(158, 42, 43, 0.3);
      color: var(--color-danger);
    }
    .alert button {
      font: inherit;
      font-weight: 600;
      padding: 0.35rem 0.8rem;
      border: none;
      border-radius: 0.5rem;
      background: var(--color-danger);
      color: #fff;
      cursor: pointer;
    }

    top-grid {
      display: flex;
      flex-direction: column;
      gap: 1.35rem;
      margin-bottom: 1.35rem;
    }
    
    .panel {
      background: var(--bg-card);
      border: 1px solid rgba(104, 76, 48, 0.16);
      border-radius: 1rem;
      padding: 1.35rem;
      box-shadow: 0 4px 14px rgba(20, 12, 7, 0.04);
    }
    .section-header h2 {
      margin: 0 0 1rem;
      font-size: 1.2rem;
      color: var(--color-espresso);
    }

    .state-msg { margin: 0; color: var(--color-taupe); font-size: 0.9rem; }

    .friends-grid {
      list-style: none;
      padding: 0;
      margin: 0;
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }
    .friends-grid li {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 0.75rem;
      padding: 0.8rem 1rem;
      border-radius: 0.75rem;
      background: var(--bg-page);
      border: 1px solid rgba(104, 76, 48, 0.1);
    }
    .user-info { display: flex; align-items: center; gap: 0.75rem; min-width: 0; }
    .avatar {
      width: 2.35rem;
      height: 2.35rem;
      border-radius: 999px;
      background: var(--color-saddle);
      color: #fff;
      font-weight: 700;
      display: grid;
      place-items: center;
      flex-shrink: 0;
    }
    .details { display: flex; flex-direction: column; min-width: 0; }
    .details strong {
      color: var(--color-espresso);
      font-size: 0.95rem;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .details span {
      color: var(--color-taupe);
      font-size: 0.8rem;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .btn-remove {
      font: inherit;
      font-size: 0.8rem;
      font-weight: 600;
      padding: 0.4rem 0.75rem;
      border-radius: 0.55rem;
      border: 1px solid rgba(158, 42, 43, 0.35);
      background: transparent;
      color: var(--color-danger);
      cursor: pointer;
      white-space: nowrap;
      transition: background 0.15s ease, color 0.15s ease;
    }
    .btn-remove:hover:not(:disabled) {
      background: var(--color-danger);
      color: #fff;
    }
    .btn-remove:disabled { opacity: 0.55; cursor: not-allowed; }

    .friends-grid li.empty {
      grid-column: 1 / -1;
      justify-content: center;
      padding: 1.5rem;
      color: var(--color-taupe);
      font-size: 0.9rem;
      border: none;
    }
  `,
})
export class FriendsComponent implements OnInit {
  private readonly service = inject(FriendsService);

  protected readonly friends = signal<FriendUser[]>([]);
  protected readonly incomingRequests = signal<FriendRequest[]>([]);
  protected readonly outgoingRequests = signal<FriendRequest[]>([]);
  protected readonly loading = signal(true);
  protected readonly busy = signal(false);
  protected readonly error = signal<string | null>(null);

  protected readonly unavailableIds = computed(() => {
    const ids = new Set<number>();
    for (const f of this.friends()) ids.add(f.id);
    for (const r of this.incomingRequests()) ids.add(r.sender.id);
    for (const r of this.outgoingRequests()) ids.add(r.receiver.id);
    return ids;
  });

  ngOnInit() {
    this.loadOverview();
  }

  protected loadOverview() {
    this.loading.set(true);
    this.error.set(null);
    this.service.getOverview().subscribe({
      next: (res) => {
        this.friends.set(res.friends);
        this.incomingRequests.set(res.incomingRequests);
        this.outgoingRequests.set(res.outgoingRequests);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Nie udało się pobrać listy znajomych.');
        this.loading.set(false);
      },
    });
  }

  protected sendInvite(receiverId: number) {
    this.busy.set(true);
    this.error.set(null);
    this.service.sendRequest(receiverId).subscribe({
      next: () => {
        this.busy.set(false);
        this.loadOverview();
      },
      error: (err) => {
        this.error.set(err.error?.message || 'Nie udało się wysłać zaproszenia.');
        this.busy.set(false);
      },
    });
  }

  protected respondToRequest(event: { id: number; action: FriendRequestAction }) {
    this.busy.set(true);
    this.error.set(null);
    this.service.respondToRequest(event.id, event.action).subscribe({
      next: () => {
        this.busy.set(false);
        this.loadOverview();
      },
      error: () => {
        this.error.set('Nie udało się zaktualizować zaproszenia.');
        this.busy.set(false);
      },
    });
  }

  protected removeFriend(friendId: number) {
    this.busy.set(true);
    this.error.set(null);
    this.service.removeFriend(friendId).subscribe({
      next: () => {
        this.busy.set(false);
        this.loadOverview();
      },
      error: () => {
        this.error.set('Nie udało się usunąć znajomego.');
        this.busy.set(false);
      },
    });
  }
}