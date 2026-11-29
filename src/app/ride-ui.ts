import { RideStatus } from './models';

const PALETTE = [
  '#6f42c1',
  '#d63384',
  '#0aa2c0',
  '#795548',
  '#1f3a93',
  '#808000',
  '#343a40',
  '#ff6f00',
];

export const FREE_COLOR = '#198754';
export const BUSY_COLOR = '#dc3545';

export const rideColor = (id: number) => PALETTE[id % PALETTE.length];

export function badgeClass(status: RideStatus) {
  switch (status) {
    case 'REQUESTED':
      return 'bg-secondary';
    case 'ASSIGNED':
      return 'bg-info text-dark';
    case 'IN_PROGRESS':
      return 'bg-warning text-dark';
    default:
      return 'bg-success';
  }
}
