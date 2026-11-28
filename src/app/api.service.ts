import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Driver, Ride, RideRequest } from './models';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private http = inject(HttpClient);

  getDrivers() {
    return this.http.get<Driver[]>('/api/drivers');
  }

  getRides() {
    return this.http.get<Ride[]>('/api/rides');
  }

  requestRide(req: RideRequest) {
    return this.http.post<Ride>('/api/rides', req);
  }
}
