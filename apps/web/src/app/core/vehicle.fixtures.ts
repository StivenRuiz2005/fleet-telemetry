import { Vehicle } from './vehicle.model';

export const buildVehicle = (overrides: Partial<Vehicle> = {}): Vehicle => ({
  vehicle_id: 'VH-001',
  last_lat: 4.711,
  last_lng: -74.0721,
  last_seen: '2026-01-01T10:00:00Z',
  status: 'En movimiento',
  ...overrides,
});
