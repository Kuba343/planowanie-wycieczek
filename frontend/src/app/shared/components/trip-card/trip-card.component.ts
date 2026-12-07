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
    <article class="card">
      <div class="media">
        @if (trip.imageUrl; as imageUrl) {
          <img [src]="imageUrl" [alt]="trip.name" loading="lazy" />
        } @else {
          <div class="placeholder">{{ trip.destination }}</div>
        }
        @if (trip.category; as category) {
          <span class="badge">{{ category.name }}</span>
        }
      </div>

      <div class="content">
        <p class="destination">{{ trip.destination }}</p>
        <h2>{{ trip.name }}</h2>
        <p class="description">{{ trip.description }}</p>

        @if (trip.targetGroup) {
          <div class="meta-tag">
            <span>Dla kogo:</span> <strong>{{ trip.targetGroup }}</strong>
          </div>
        }

        @if (trip.days?.length) {
          <details class="schedule">
            <summary>Plan wycieczki ({{ trip.days!.length }} dni)</summary>
            <div class="days-list">
              @for (day of trip.days; track day.id) {
                <div class="day-block">
                  <h3>Dzień {{ day.dayNumber }} · {{ day.title }}</h3>
                  <ul>
                    @for (activity of day.activities; track $index) {
                      <li>
                        <div class="act-header">
                          <strong>{{ activity.title }}</strong>
                          <span>{{ activity.estimatedDurationMinutes }} min</span>
                        </div>
                        <div class="act-loc">{{ activity.location }}</div>
                        <p>{{ activity.description }}</p>
                      </li>
                    } @empty {
                      <li class="empty-act">Brak zaplanowanych aktywności.</li>
                    }
                  </ul>
                </div>
              }
            </div>
          </details>
        }
      </div>
    </article>
  `,
  styles: `
    :host { display: block; }
    .card {
      display: flex;
      flex-direction: column;
      background: var(--bg-card);
      border: 1px solid rgba(104, 76, 48, 0.16);
      border-radius: 1rem;
      overflow: hidden;
      box-shadow: 0 4px 14px rgba(20, 12, 7, 0.05);
      transition: transform 0.18s ease, box-shadow 0.18s ease;
    }
    .card:hover {
      transform: translateY(-3px);
      box-shadow: 0 10px 24px rgba(20, 12, 7, 0.1);
    }
    .media { position: relative; background: #e8e0d5; }
    img { display: block; width: 100%; aspect-ratio: 16 / 9; object-fit: cover; }
    .placeholder {
      aspect-ratio: 16 / 9;
      display: grid;
      place-items: center;
      font-weight: 600;
      color: var(--color-bronze);
    }
    .badge {
      position: absolute;
      top: 0.75rem;
      right: 0.75rem;
      background: rgba(255, 255, 255, 0.94);
      color: var(--color-umber);
      padding: 0.25rem 0.7rem;
      border-radius: 999px;
      font-size: 0.75rem;
      font-weight: 700;
      box-shadow: 0 2px 6px rgba(0, 0, 0, 0.1);
    }
    .content {
      padding: 1.25rem;
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      flex: 1;
    }
    .destination {
      margin: 0;
      font-size: 0.8rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: var(--color-bronze);
    }
    h2 { margin: 0; font-size: 1.2rem; color: var(--color-espresso); }
    .description {
      margin: 0.15rem 0 0.5rem;
      font-size: 0.92rem;
      line-height: 1.5;
      color: #4a3f37;
      flex: 1;
    }
    .meta-tag {
      font-size: 0.85rem;
      color: var(--color-taupe);
      background: var(--bg-page);
      padding: 0.45rem 0.75rem;
      border-radius: 0.5rem;
    }
    .meta-tag strong { color: var(--color-umber); }
    .schedule {
      margin-top: 0.5rem;
      border-top: 1px solid rgba(104, 76, 48, 0.15);
      padding-top: 0.75rem;
    }
    summary {
      cursor: pointer;
      font-weight: 600;
      font-size: 0.9rem;
      color: var(--color-saddle);
      user-select: none;
    }
    summary:hover { color: var(--color-espresso); }
    .days-list { margin-top: 0.75rem; display: flex; flex-direction: column; gap: 0.75rem; }
    .day-block {
      background: var(--bg-page);
      padding: 0.75rem;
      border-radius: 0.6rem;
    }
    .day-block h3 { margin: 0 0 0.5rem; font-size: 0.92rem; color: var(--color-umber); }
    ul { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 0.5rem; }
    li {
      background: var(--bg-card);
      padding: 0.55rem 0.7rem;
      border-radius: 0.45rem;
      border-left: 3px solid var(--color-bronze);
      font-size: 0.85rem;
    }
    .act-header { display: flex; justify-content: space-between; gap: 0.5rem; color: var(--color-espresso); }
    .act-header span { color: var(--color-taupe); font-size: 0.78rem; white-space: nowrap; }
    .act-loc { font-size: 0.78rem; color: var(--color-bronze); margin-top: 0.15rem; }
    li p { margin: 0.3rem 0 0; color: #554940; line-height: 1.4; }
    .empty-act { border-left: none; color: var(--color-taupe); }
  `,
})
export class TripCardComponent {
  @Input({ required: true }) trip!: TripCardData;
}