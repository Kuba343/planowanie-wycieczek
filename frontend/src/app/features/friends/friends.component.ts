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
  templateUrl: './friends.component.html',
  styleUrl: './friends.component.scss',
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