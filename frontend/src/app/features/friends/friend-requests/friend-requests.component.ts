import { Component, EventEmitter, Input, Output } from '@angular/core';
import type { FriendRequest, FriendRequestAction } from '../../../core/services/friends.service';

@Component({
  selector: 'app-friend-requests',
  template: `
    <section>
      <h2>Otrzymane zaproszenia</h2>
      <ul>
        @for (request of incoming; track request.id) {
          <li>
            {{ request.sender.username }}
            <button type="button" [disabled]="busy" (click)="respond.emit({ id: request.id, action: 'ACCEPT' })">
              Akceptuj
            </button>
            <button type="button" [disabled]="busy" (click)="respond.emit({ id: request.id, action: 'REJECT' })">
              Odrzuć
            </button>
          </li>
        } @empty {
          <li>Brak otrzymanych zaproszeń.</li>
        }
      </ul>
      <h2>Wysłane zaproszenia</h2>
      <ul>
        @for (request of outgoing; track request.id) {
          <li>{{ request.receiver.username }} · Oczekuje na odpowiedź</li>
        } @empty {
          <li>Brak oczekujących wysłanych zaproszeń.</li>
        }
      </ul>
    </section>
  `,
  styles: `
    button { font: inherit; margin-inline-start: 0.25rem; }
    li { margin-block: 0.5rem; }
  `,
})
export class FriendRequestsComponent {
  @Input({ required: true }) incoming!: FriendRequest[];
  @Input({ required: true }) outgoing!: FriendRequest[];
  @Input() busy = false;
  @Output() readonly respond = new EventEmitter<{ id: number; action: FriendRequestAction }>();
}
