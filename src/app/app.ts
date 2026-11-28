import { AfterViewInit, Component, inject, signal } from '@angular/core';
import * as L from 'leaflet';
import { ApiService } from './api.service';
import { LiveService } from './live.service';
import { Driver, Ride } from './models';

@Component({
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App implements AfterViewInit {
  private api = inject(ApiService);
  private live = inject(LiveService);

  private map!: L.Map;
  private driverMarkers = new Map<number, L.CircleMarker>();
  private pickupMarker?: L.CircleMarker;
  private dropMarker?: L.CircleMarker;

  pickup = signal<L.LatLng | null>(null);
  drop = signal<L.LatLng | null>(null);
  rides = signal<Ride[]>([]);
  message = signal('Click the map to set the pickup point.');

  ngAfterViewInit() {
    this.map = L.map('map').setView([25.2, 55.27], 11);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(this.map);

    this.map.on('click', (e) => this.onMapClick(e.latlng));

    this.api.getDrivers().subscribe((d) => this.updateDrivers(d));
    this.api.getRides().subscribe((r) => this.rides.set(r));
    this.live.drivers$.subscribe((d) => this.updateDrivers(d));
    this.live.rides$.subscribe((r) => this.rides.set(r));
  }

  private onMapClick(pos: L.LatLng) {
    if (!this.pickup()) {
      this.pickup.set(pos);
      this.pickupMarker = this.dot(pos, 'blue').addTo(this.map);
      this.message.set('Now click the drop-off point.');
    } else if (!this.drop()) {
      this.drop.set(pos);
      this.dropMarker = this.dot(pos, 'orange').addTo(this.map);
      this.message.set('Ready. Press Request ride.');
    }
  }

  requestRide() {
    const p = this.pickup();
    const d = this.drop();
    if (!p || !d) return;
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
          this.message.set('Ride requested!');
          this.reset(false);
        },
        error: (err) => this.message.set('Request failed: ' + (err.error?.message ?? err.status)),
      });
  }

  reset(clearMessage = true) {
    this.pickupMarker?.remove();
    this.dropMarker?.remove();
    this.pickup.set(null);
    this.drop.set(null);
    if (clearMessage) this.message.set('Click the map to set the pickup point.');
  }

  private updateDrivers(drivers: Driver[]) {
    for (const d of drivers) {
      const color = d.status === 'AVAILABLE' ? 'green' : 'red';
      const existing = this.driverMarkers.get(d.id);
      if (existing) {
        existing.setLatLng([d.latitude, d.longitude]);
        existing.setStyle({ color, fillColor: color });
        existing.setTooltipContent(`${d.name} (${d.status})`);
      } else {
        const m = this.dot(L.latLng(d.latitude, d.longitude), color, 9)
          .bindTooltip(`${d.name} (${d.status})`)
          .addTo(this.map);
        this.driverMarkers.set(d.id, m);
      }
    }
  }

  private dot(pos: L.LatLng, color: string, radius = 7) {
    return L.circleMarker(pos, { radius, color, fillColor: color, fillOpacity: 0.85 });
  }
}
