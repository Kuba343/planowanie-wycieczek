import { Component, Input } from '@angular/core';

export interface TripCardDay {
  id: number;
  dayNumber: number;
  title: string;
  activities: {
    title: string;
    location: string;
    description: string;
    estimatedDurationMinutes: number;
  }[];
}

export interface TripCardData {
  name: string;
  description: string;
  destination: string;
  imageUrl?: string | null;
  category?: { name: string };
  targetGroup?: string;
  days?: TripCardDay[];
}

@Component({
  selector: 'app-trip-card',
  templateUrl: './trip-card.component.html',
  styleUrl: './trip-card.component.scss',
})
export class TripCardComponent {
  @Input({ required: true }) trip!: TripCardData;
}