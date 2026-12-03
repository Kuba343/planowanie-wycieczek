import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import type { User } from './auth.service';

export type FriendUser = Pick<User, 'id' | 'username' | 'email'>;
export type FriendRequestAction = 'ACCEPT' | 'REJECT';

export interface FriendRequest {
  id: number;
  sender: FriendUser;
  receiver: FriendUser;
}

export interface FriendsOverview {
  friends: FriendUser[];
  incomingRequests: FriendRequest[];
  outgoingRequests: FriendRequest[];
}

@Injectable({ providedIn: 'root' })
export class FriendsService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'http://localhost:3000/api/friends';

  getOverview() {
    return this.http.get<FriendsOverview>(this.apiUrl);
  }

  searchUsers(query: string) {
    return this.http.get<FriendUser[]>(`${this.apiUrl}/search`, { params: { q: query } });
  }

  sendRequest(receiverId: number) {
    return this.http.post<unknown>(`${this.apiUrl}/requests`, { receiverId });
  }

  respondToRequest(id: number, action: FriendRequestAction) {
    return this.http.patch<unknown>(`${this.apiUrl}/requests/${id}`, { action });
  }

  removeFriend(friendId: number) {
    return this.http.delete<void>(`${this.apiUrl}/${friendId}`);
  }
}
