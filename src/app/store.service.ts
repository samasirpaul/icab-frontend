import { Injectable, computed, inject, signal } from '@angular/core';
import { ApiService } from './api.service';
import { LiveService } from './live.service';
import { Driver, Ride } from './models';

@Injectable({ providedIn: 'root' })
export class StoreService {
  private api = inject(ApiService);
  private live = inject(LiveService);

  readonly drivers = signal<Driver[]>([]);
  readonly rides = signal<Ride[]>([]);

  readonly availableCount = computed(
    () => this.drivers().filter((d) => d.status === 'AVAILABLE').length,
  );
  readonly onTripCount = computed(
    () => this.drivers().filter((d) => d.status === 'ON_TRIP').length,
  );
  readonly activeRides = computed(
    () => this.rides().filter((r) => r.status !== 'COMPLETED').length,
  );
  readonly completedRides = computed(
    () => this.rides().filter((r) => r.status === 'COMPLETED').length,
  );

  constructor() {
    this.api.getDrivers().subscribe((d) => this.drivers.set(d));
    this.api.getRides().subscribe((r) => this.rides.set(r));
    this.live.drivers$.subscribe((d) => this.drivers.set(d));
    this.live.rides$.subscribe((r) => this.rides.set(r));
  }
}
