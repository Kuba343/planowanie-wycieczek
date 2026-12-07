import { Component, EventEmitter, Input, Output } from '@angular/core';
import type { FriendRequest, FriendRequestAction } from '../../../core/services/friends.service';

@Component({
  selector: 'app-friend-requests',
  template: `
    <section class="panel">
      <div class="group">
        <h2>Otrzymane zaproszenia ({{ incoming.length }})</h2>
        <ul>
          @for (request of incoming; track request.id) {
            <li>
              <div class="user-info">
                <strong>{{ request.sender.username }}</strong>
                <span>{{ request.sender.email }}</span>
              </div>
              <div class="actions">
                <button
                  type="button"
                  class="btn-accept"
                  [disabled]="busy"
                  (click)="respond.emit({ id: request.id, action: 'ACCEPT' })"
                >
                  Akceptuj
                </button>
                <button
                  type="button"
                  class="btn-reject"
                  [disabled]="busy"
                  (click)="respond.emit({ id: request.id, action: 'REJECT' })"
                >
                  Odrzuć
                </button>
              </div>
            </li>
          } @empty {
            <li class="empty">Brak otrzymanych zaproszeń.</li>
          }
        </ul>
      </div>

      <div class="group divider">
        <h2>Wysłane zaproszenia ({{ outgoing.length }})</h2>
        <ul>
          @for (request of outgoing; track request.id) {
            <li>
              <div class="user-info">
                <strong>{{ request.receiver.username }}</strong>
                <span>{{ request.receiver.email }}</span>
              </div>
              <span class="pending-badge">Oczekuje</span>
            </li>
          } @empty {
            <li class="empty">Brak oczekujących wysłanych zaproszeń.</li>
          }
        </ul>
      </div>
    </section>
  `,
  styles: `
    .panel {
      background: var(--bg-card);
      border: 1px solid rgba(104, 76, 48, 0.16);
      border-radius: 1rem;
      padding: 1.35rem;
      box-shadow: 0 4px 14px rgba(20, 12, 7, 0.04);
      display: flex;
      flex-direction: column;
      gap: 1.25rem;
    }
    .divider {
      padding-top: 1.15rem;
      border-top: 1px solid rgba(104, 76, 48, 0.14);
    }
    h2 { margin: 0 0 0.85rem; font-size: 1.15rem; color: var(--color-espresso); }
    ul { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 0.55rem; }
    li {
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
    .actions { display: flex; gap: 0.4rem; }
    button {
      font: inherit;
      font-size: 0.82rem;
      font-weight: 600;
      padding: 0.4rem 0.8rem;
      border-radius: 0.55rem;
      border: none;
      cursor: pointer;
    }
    button:disabled { opacity: 0.6; cursor: not-allowed; }
    .btn-accept { background: var(--color-saddle); color: #fff; }
    .btn-accept:hover:not(:disabled) { background: var(--color-umber); }
    .btn-reject { background: transparent; border: 1px solid var(--color-danger); color: var(--color-danger); }
    .btn-reject:hover:not(:disabled) { background: var(--color-danger); color: #fff; }
    .pending-badge {
      font-size: 0.78rem;
      font-weight: 600;
      color: var(--color-taupe);
      background: rgba(135, 124, 114, 0.14);
      padding: 0.25rem 0.65rem;
      border-radius: 999px;
    }
    .empty { color: var(--color-taupe); font-size: 0.9rem; justify-content: center; }
  `,
})
export class FriendRequestsComponent {
  @Input({ required: true }) incoming!: FriendRequest[];
  @Input({ required: true }) outgoing!: FriendRequest[];
  @Input() busy = false;
  @Output() readonly respond = new EventEmitter<{ id: number; action: FriendRequestAction }>();
}