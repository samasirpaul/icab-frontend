import { Component, computed, inject, signal } from '@angular/core';
import * as L from 'leaflet';
import { ApiService } from './api.service';
import { StoreService } from './store.service';
import { RideMap } from './ride-map';
import { RidesTable } from './rides-table';
import { badgeClass, rideColor } from './ride-ui';

@Component({
  selector: 'app-passenger',
  imports: [RideMap, RidesTable],
  template: `
    <div class="container-fluid mt-3">
      <div class="row g-3">
        <div class="col-lg-8">
          <app-ride-map
            [interactive]="true"
            [pickup]="pickup()"
            [drop]="drop()"
            (picked)="onPick($event)"
          />
        </div>

        <div class="col-lg-4">
          <div class="card">
            <div class="card-body">
              <h5 class="card-title">Book a ride</h5>
              <p class="text-muted">{{ message() }}</p>
              <p class="mb-1">
                Pickup:
                @if (pickup(); as p) {
                  {{ p.lat.toFixed(4) }}, {{ p.lng.toFixed(4) }}
                } @else {
                  -
                }
              </p>
              <p>
                Drop-off:
                @if (drop(); as d) {
                  {{ d.lat.toFixed(4) }}, {{ d.lng.toFixed(4) }}
                } @else {
                  -
                }
              </p>
              <button
                class="btn btn-primary me-2"
                [disabled]="!pickup() || !drop() || sending()"
                (click)="requestRide()"
              >
                Request ride
              </button>
              <button class="btn btn-outline-secondary" (click)="reset()">Clear</button>
            </div>
          </div>

          @if (myRide(); as r) {
            <div class="card mt-3" [style.border-left]="'6px solid ' + color(r.id)">
              <div class="card-body">
                <h5 class="card-title">Your ride #{{ r.id }}</h5>
                <p class="mb-1">
                  Status: <span class="badge" [class]="badge(r.status)">{{ r.status }}</span>
                </p>
                <p class="mb-0">Driver: {{ r.driverName || 'Finding a driver...' }}</p>
              </div>
            </div>
          }
        </div>
      </div>

      <app-rides-table [rides]="store.rides()" />
    </div>
  `,
})
export class Passenger {
  private api = inject(ApiService);
  store = inject(StoreService);

  pickup = signal<L.LatLng | null>(null);
  drop = signal<L.LatLng | null>(null);
  message = signal('Click the map to set the pickup point.');
  sending = signal(false);

  color = rideColor;
  badge = badgeClass;

  myRide = computed(() => {
    const mine = this.store.rides().filter((r) => r.passengerId === 1);
    return mine.length ? mine.reduce((a, b) => (b.id > a.id ? b : a)) : null;
  });

  onPick(pos: L.LatLng) {
    if (!this.pickup()) {
      this.pickup.set(pos);
      this.message.set('Now click the drop-off point.');
    } else if (!this.drop()) {
      this.drop.set(pos);
      this.message.set('Ready. Press Request ride.');
    }
  }

  requestRide() {
    const p = this.pickup();
    const d = this.drop();
    if (!p || !d) return;
    this.sending.set(true);
    this.api
      .requestRide({
        passengerId: 1,
        pickupLat: p.lat,
        pickupLng: p.lng,
        dropLat: d.lat,
        dropLng: d.lng,
      })
      .subscribe({
        next: () => {
          this.sending.set(false);
          this.reset(false);
          this.message.set('Ride requested! Watch your car on the map.');
        },
        error: (err) => {
          this.sending.set(false);
          this.message.set('Request failed: ' + (err.error?.message ?? err.status));
        },
      });
  }

  reset(clearMessage = true) {
    this.pickup.set(null);
    this.drop.set(null);
    if (clearMessage) this.message.set('Click the map to set the pickup point.');
  }
}
