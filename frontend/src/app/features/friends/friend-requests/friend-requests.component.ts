import { Component, input, output } from '@angular/core';
import type { FriendRequest, FriendRequestAction } from '../../../core/services/friends.service';

@Component({
  selector: 'app-friend-requests',
  templateUrl: './friend-requests.component.html',
  styleUrl: './friend-requests.component.scss',
})
export class FriendRequestsComponent {
  readonly incoming = input.required<FriendRequest[]>();
  readonly outgoing = input.required<FriendRequest[]>();
  readonly busy = input(false);
  readonly respond = output<{ id: number; action: FriendRequestAction }>();
}