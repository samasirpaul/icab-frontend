export type DriverStatus = 'AVAILABLE' | 'ON_TRIP';
export type RideStatus = 'REQUESTED' | 'ASSIGNED' | 'IN_PROGRESS' | 'COMPLETED';

export interface Driver {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  status: DriverStatus;
}

export interface Ride {
  id: number;
  passengerId: number;
  passengerName: string;
  driverId: number;
  driverName: string;
  pickupLat: number;
  pickupLng: number;
  dropLat: number;
  dropLng: number;
  status: RideStatus;
  createdAt: string;
}

export interface RideRequest {
  passengerId: number;
  pickupLat: number;
  pickupLng: number;
  dropLat: number;
  dropLng: number;
}
