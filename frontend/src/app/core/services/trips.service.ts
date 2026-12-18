import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

export interface TripActivity {
  title: string;
  location: string;
  description: string;
  estimatedDurationMinutes: number;
}

export interface TripDay {
  id: number;
  dayNumber: number;
  date?: string | null;
  title: string;
  activities: TripActivity[];
  tripId?: number | null;
}

export type ParticipationStatus = 'invited' | 'interested' | 'confirmed' | 'declined' | 'cancelled';
export type DepositStatus = 'unpaid' | 'partial' | 'paid';

export interface TripUser {
  id: number;
  username: string;
  email: string;
}

export interface TripParticipant {
  tripId: number;
  userId: number;
  participationStatus: ParticipationStatus;
  depositStatus: DepositStatus;
  depositPaid: number;
  invitedAt: string;
  user: TripUser;
}

export interface TripCategory {
  id: number;
  name: string;
}

export interface Trip {
  id: number;
  name: string;
  destination: string;
  description: string;
  startDate: string;
  endDate: string;
  pricePerPerson: number;
  depositPerPerson: number;
  maxParticipants: number;
  confirmationDeadline: string;
  imageUrl?: string | null;
  categoryId: number;
  organizerId: number;
  createdAt: string;
  category: TripCategory;
  organizer: TripUser;
  days: TripDay[];
  participants: TripParticipant[];
}

export interface CreateTripPayload {
  name: string;
  destination: string;
  description?: string;
  startDate: string;
  endDate: string;
  pricePerPerson: number;
  depositPerPerson?: number;
  maxParticipants: number;
  confirmationDeadline: string;
  imageUrl?: string | null;
  categoryId: number;
  templateId?: number;
}

export type UpdateTripPayload = Partial<Omit<CreateTripPayload, 'templateId'>>;

export interface UpsertDayPayload {
  dayNumber: number;
  date?: string | null;
  title: string;
  activities: TripActivity[];
}

export interface UpdateParticipantPayload {
  participationStatus?: ParticipationStatus;
  depositStatus?: DepositStatus;
  depositPaid?: number;
}

@Injectable({ providedIn: 'root' })
export class TripsService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'http://localhost:3000/api/trips';

  getTrips(): Observable<Trip[]> {
    return this.http.get<Trip[]>(this.apiUrl);
  }

  getTripById(id: number): Observable<Trip> {
    return this.http.get<Trip>(`${this.apiUrl}/${id}`);
  }

  createTrip(payload: CreateTripPayload): Observable<Trip> {
    return this.http.post<Trip>(this.apiUrl, payload);
  }

  updateTrip(id: number, payload: UpdateTripPayload): Observable<Trip> {
    return this.http.patch<Trip>(`${this.apiUrl}/${id}`, payload);
  }

  deleteTrip(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  upsertDay(tripId: number, payload: UpsertDayPayload): Observable<TripDay> {
    return this.http.post<TripDay>(`${this.apiUrl}/${tripId}/days`, payload);
  }

  deleteDay(tripId: number, dayId: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${tripId}/days/${dayId}`);
  }

  inviteParticipant(tripId: number, userId: number): Observable<TripParticipant> {
    return this.http.post<TripParticipant>(`${this.apiUrl}/${tripId}/participants`, { userId });
  }

  updateParticipant(
    tripId: number,
    userId: number,
    payload: UpdateParticipantPayload,
  ): Observable<TripParticipant> {
    return this.http.patch<TripParticipant>(
      `${this.apiUrl}/${tripId}/participants/${userId}`,
      payload,
    );
  }

  removeParticipant(tripId: number, userId: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${tripId}/participants/${userId}`);
  }
}
