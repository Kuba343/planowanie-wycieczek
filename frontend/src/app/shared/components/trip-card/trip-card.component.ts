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
  template: `
    <article>
      @if (trip.imageUrl; as imageUrl) {
        <img [src]="imageUrl" alt="" loading="lazy" />
      }
      <div class="content">
        <h2>{{ trip.name }}</h2>
        <p>{{ trip.destination }} @if (trip.category; as category) { · {{ category.name }} }</p>
        <p>{{ trip.description }}</p>
        @if (trip.targetGroup) {
          <p><strong>Dla kogo:</strong> {{ trip.targetGroup }}</p>
        }
        @if (trip.days?.length) {
          <details>
            <summary>Plan wycieczki</summary>
            @for (day of trip.days; track day.id) {
              <h3>Dzień {{ day.dayNumber }} · {{ day.title }}</h3>
              <ul>
                @for (activity of day.activities; track $index) {
                  <li>
                    <strong>{{ activity.title }}</strong>
                    <div>{{ activity.location }} · {{ activity.estimatedDurationMinutes }} min</div>
                    <p>{{ activity.description }}</p>
                  </li>
                } @empty {
                  <li>Brak zaplanowanych aktywności.</li>
                }
              </ul>
            }
          </details>
        }
      </div>
    </article>
  `,
  styles: `
    :host { display: block; height: 100%; }
    article { height: 100%; background: var(--bg-card); border-radius: 0.75rem; overflow: hidden; }
    img { display: block; width: 100%; aspect-ratio: 16 / 9; object-fit: cover; }
    .content { padding: 1rem; }
    h2 { margin: 0; font-size: 1.25rem; }
  `,
})
export class TripCardComponent {
  @Input({ required: true }) trip!: TripCardData;
}
