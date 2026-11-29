import { Component, ViewEncapsulation, computed, input } from '@angular/core';
import { Ride } from './models';
import { badgeClass, rideColor } from './ride-ui';

@Component({
  selector: 'app-rides-table',
  encapsulation: ViewEncapsulation.None,
  styles: `
    .rides-scroll {
      max-height: 280px;
      overflow-y: auto;
    }
    .rides-scroll thead th {
      position: sticky;
      top: 0;
      z-index: 1;
      background: #fff;
      box-shadow: inset 0 -1px 0 #dee2e6;
    }
  `,
  template: `
    <div class="card mt-3">
      <div class="card-body">
        <h5 class="card-title">Rides</h5>
        <div class="rides-scroll">
          <table class="table table-sm table-striped align-middle mb-0">
            <thead>
              <tr>
                <th></th>
                <th>ID</th>
                <th>Passenger</th>
                <th>Driver</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              @for (r of sorted(); track r.id) {
                <tr>
                  <td>
                    <span
                      style="display:inline-block;width:12px;height:12px;border-radius:50%"
                      [style.background]="color(r.id)"
                    ></span>
                  </td>
                  <td>{{ r.id }}</td>
                  <td>{{ r.passengerName }}</td>
                  <td>{{ r.driverName || '-' }}</td>
                  <td>
                    <span class="badge" [class]="badge(r.status)">{{ r.status }}</span>
                  </td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="5" class="text-muted">No rides yet.</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `,
})
export class RidesTable {
  rides = input.required<Ride[]>();
  sorted = computed(() => [...this.rides()].sort((a, b) => b.id - a.id));
  color = rideColor;
  badge = badgeClass;
}
