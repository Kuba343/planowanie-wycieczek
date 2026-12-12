import { Component, EventEmitter, Input, Output } from '@angular/core';
import type { FriendRequest, FriendRequestAction } from '../../../core/services/friends.service';

@Component({
  selector: 'app-friend-requests',
  templateUrl: './friend-requests.component.html',
  styleUrl: './friend-requests.component.scss',
})
export class FriendRequestsComponent {
  @Input({ required: true }) incoming!: FriendRequest[];
  @Input({ required: true }) outgoing!: FriendRequest[];
  @Input() busy = false;
  @Output() readonly respond = new EventEmitter<{ id: number; action: FriendRequestAction }>();
}