import {
  AfterViewInit,
  Component,
  ElementRef,
  OnDestroy,
  ViewEncapsulation,
  effect,
  inject,
  input,
  output,
  viewChild,
} from '@angular/core';
import * as L from 'leaflet';
import { StoreService } from './store.service';
import { BUSY_COLOR, FREE_COLOR, rideColor } from './ride-ui';
import { Driver, Ride } from './models';

@Component({
  selector: 'app-ride-map',
  encapsulation: ViewEncapsulation.None,
  template: '<div #mapEl class="ride-map"></div>',
  styles: `
    .ride-map {
      height: 65vh;
      border-radius: 6px;
    }
    .car-badge {
      width: 30px;
      height: 30px;
      border-radius: 50%;
      background: var(--c);
      border: 2px solid #fff;
      box-shadow: 0 1px 5px rgba(0, 0, 0, 0.5);
      font-size: 16px;
      line-height: 26px;
      text-align: center;
    }
    .pin-badge {
      width: 22px;
      height: 22px;
      border-radius: 50%;
      background: var(--c);
      border: 2px solid #fff;
      box-shadow: 0 1px 4px rgba(0, 0, 0, 0.4);
      color: #fff;
      font: 700 11px/18px sans-serif;
      text-align: center;
    }
  `,
})
export class RideMap implements AfterViewInit, OnDestroy {
  private store = inject(StoreService);
  private mapEl = viewChild.required<ElementRef<HTMLDivElement>>('mapEl');

  interactive = input(false);
  pickup = input<L.LatLng | null>(null);
  drop = input<L.LatLng | null>(null);
  picked = output<L.LatLng>();

  private map?: L.Map;
  private routeLayer = L.layerGroup();
  private draftLayer = L.layerGroup();
  private cars = new Map<number, L.Marker>();
  private carColors = new Map<number, string>();

  constructor() {
    effect(() => {
      const drivers = this.store.drivers();
      const rides = this.store.rides();
      const p = this.pickup();
      const d = this.drop();
      if (!this.map) return;
      this.draw(drivers, rides);
      this.drawDraft(p, d);
    });
  }

  ngAfterViewInit() {
    this.map = L.map(this.mapEl().nativeElement).setView([25.2, 55.27], 11);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(this.map);
    this.routeLayer.addTo(this.map);
    this.draftLayer.addTo(this.map);

    if (this.interactive()) {
      this.map.on('click', (e: L.LeafletMouseEvent) => this.picked.emit(e.latlng));
    }
    this.draw(this.store.drivers(), this.store.rides());
    this.drawDraft(this.pickup(), this.drop());
  }

  ngOnDestroy() {
    this.map?.remove();
  }

  private draw(drivers: Driver[], rides: Ride[]) {
    if (!this.map) return;
    const active = rides.filter((r) => r.status !== 'COMPLETED');
    const byDriver = new Map<number, Ride>();
    active.forEach((r) => byDriver.set(r.driverId, r));

    this.routeLayer.clearLayers();
    for (const r of active) {
      const color = rideColor(r.id);
      const pickup = L.latLng(r.pickupLat, r.pickupLng);
      const drop = L.latLng(r.dropLat, r.dropLng);
      L.polyline([pickup, drop], { color, weight: 3, dashArray: '6 8', opacity: 0.7 }).addTo(
        this.routeLayer,
      );
      L.marker(pickup, { icon: this.pin(color, 'P') }).addTo(this.routeLayer);
      L.marker(drop, { icon: this.pin(color, 'D') }).addTo(this.routeLayer);

      const driver = drivers.find((d) => d.id === r.driverId);
      if (driver) {
        const target = r.status === 'IN_PROGRESS' ? drop : pickup;
        L.polyline([[driver.latitude, driver.longitude], target], { color, weight: 4 }).addTo(
          this.routeLayer,
        );
      }
    }

    for (const d of drivers) {
      const ride = byDriver.get(d.id);
      const color = ride ? rideColor(ride.id) : d.status === 'AVAILABLE' ? FREE_COLOR : BUSY_COLOR;
      const label = `${d.name} (${d.status})` + (ride ? ` - ride #${ride.id}` : '');
      let m = this.cars.get(d.id);
      if (!m) {
        m = L.marker([d.latitude, d.longitude], { icon: this.car(color), zIndexOffset: 1000 })
          .bindTooltip(label)
          .addTo(this.map);
        this.cars.set(d.id, m);
        this.carColors.set(d.id, color);
      } else {
        m.setLatLng([d.latitude, d.longitude]);
        m.setTooltipContent(label);
        if (this.carColors.get(d.id) !== color) {
          m.setIcon(this.car(color));
          this.carColors.set(d.id, color);
        }
      }
    }
  }

  private drawDraft(p: L.LatLng | null, d: L.LatLng | null) {
    this.draftLayer.clearLayers();
    if (p)
      L.circleMarker(p, {
        radius: 7,
        color: '#0d6efd',
        fillColor: '#0d6efd',
        fillOpacity: 0.85,
      }).addTo(this.draftLayer);
    if (d)
      L.circleMarker(d, {
        radius: 7,
        color: '#fd7e14',
        fillColor: '#fd7e14',
        fillOpacity: 0.85,
      }).addTo(this.draftLayer);
  }

  private car(color: string) {
    return L.divIcon({
      html: `<div class="car-badge" style="--c:${color}">🚗</div>`,
      className: '',
      iconSize: [30, 30],
      iconAnchor: [15, 15],
    });
  }

  private pin(color: string, letter: string) {
    return L.divIcon({
      html: `<div class="pin-badge" style="--c:${color}">${letter}</div>`,
      className: '',
      iconSize: [22, 22],
      iconAnchor: [11, 11],
    });
  }
}
