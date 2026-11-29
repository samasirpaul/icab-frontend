import { Component, inject } from '@angular/core';
import { StoreService } from './store.service';
import { RideMap } from './ride-map';
import { RidesTable } from './rides-table';

@Component({
  selector: 'app-ops',
  imports: [RideMap, RidesTable],
  template: `
    <div class="container-fluid mt-3">
      <div class="row g-3 mb-1">
        <div class="col-6 col-md-3">
          <div class="card text-center">
            <div class="card-body py-2">
              <div class="fs-3 text-success">{{ store.availableCount() }}</div>
              <div class="text-muted">Available cars</div>
            </div>
          </div>
        </div>
        <div class="col-6 col-md-3">
          <div class="card text-center">
            <div class="card-body py-2">
              <div class="fs-3 text-danger">{{ store.onTripCount() }}</div>
              <div class="text-muted">Cars on trip</div>
            </div>
          </div>
        </div>
        <div class="col-6 col-md-3">
          <div class="card text-center">
            <div class="card-body py-2">
              <div class="fs-3 text-warning">{{ store.activeRides() }}</div>
              <div class="text-muted">Active rides</div>
            </div>
          </div>
        </div>
        <div class="col-6 col-md-3">
          <div class="card text-center">
            <div class="card-body py-2">
              <div class="fs-3">{{ store.completedRides() }}</div>
              <div class="text-muted">Completed rides</div>
            </div>
          </div>
        </div>
      </div>

      <div class="row g-3">
        <div class="col-lg-8"><app-ride-map /></div>
        <div class="col-lg-4">
          <div class="card">
            <div class="card-body">
              <h5 class="card-title">Drivers</h5>
              <table class="table table-sm table-striped mb-0">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Status</th>
                    <th>Position</th>
                  </tr>
                </thead>
                <tbody>
                  @for (d of store.drivers(); track d.id) {
                    <tr>
                      <td>{{ d.name }}</td>
                      <td>
                        <span
                          class="badge"
                          [class]="d.status === 'AVAILABLE' ? 'bg-success' : 'bg-danger'"
                        >
                          {{ d.status === 'AVAILABLE' ? 'Available' : 'On trip' }}
                        </span>
                      </td>
                      <td class="text-muted small">
                        {{ d.latitude.toFixed(3) }}, {{ d.longitude.toFixed(3) }}
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      <app-rides-table [rides]="store.rides()" />
    </div>
  `,
})
export class Ops {
  store = inject(StoreService);
}
