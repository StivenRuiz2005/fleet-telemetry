import { Position } from './position.entity';
import { Vehicle } from './vehicle.entity';
import { VehicleStatus } from './vehicle-status';

const BASE = new Date('2026-01-01T10:00:00Z');
const at = (seconds: number) => new Date(BASE.getTime() + seconds * 1000);

const position = (lat: number, lng: number, receivedAt: Date) =>
  new Position('VH-001', lat, lng, receivedAt, receivedAt);

describe('Vehicle', () => {
  let vehicle: Vehicle;

  beforeEach(() => {
    vehicle = new Vehicle('VH-001');
  });

  it('has no last position when created', () => {
    expect(vehicle.lastPosition).toBeUndefined();
  });

  it('reports NO_SIGNAL when it has no positions', () => {
    expect(vehicle.getStatus(BASE)).toBe(VehicleStatus.NO_SIGNAL);
  });

  it('reports MOVING when a different coordinate arrived in the last 60s', () => {
    vehicle.addPosition(position(4.71, -74.07, at(0)));
    vehicle.addPosition(position(4.72, -74.08, at(10)));

    expect(vehicle.getStatus(at(30))).toBe(VehicleStatus.MOVING);
  });

  it('reports STOPPED when the same coordinate repeats for over a minute', () => {
    vehicle.addPosition(position(4.71, -74.07, at(0)));
    vehicle.addPosition(position(4.72, -74.08, at(10)));
    vehicle.addPosition(position(4.72, -74.08, at(40)));
    vehicle.addPosition(position(4.72, -74.08, at(80)));

    expect(vehicle.getStatus(at(100))).toBe(VehicleStatus.STOPPED);
  });

  it('reports NO_SIGNAL when nothing was received for over 2 minutes', () => {
    vehicle.addPosition(position(4.71, -74.07, at(0)));
    vehicle.addPosition(position(4.72, -74.08, at(10)));

    expect(vehicle.getStatus(at(10 + 121))).toBe(VehicleStatus.NO_SIGNAL);
  });

  it('is not NO_SIGNAL exactly at the 2 minute boundary', () => {
    vehicle.addPosition(position(4.71, -74.07, at(0)));

    expect(vehicle.getStatus(at(120))).not.toBe(VehicleStatus.NO_SIGNAL);
  });

  it('discards positions older than the retention window', () => {
    vehicle.addPosition(position(4.71, -74.07, at(0)));
    vehicle.addPosition(position(4.72, -74.08, at(200)));

    // la posición de t=0 se descartó: ya no hay "movimiento" que detectar
    expect(vehicle.getStatus(at(210))).toBe(VehicleStatus.STOPPED);
  });

  it('keeps the most recent position as lastPosition', () => {
    vehicle.addPosition(position(4.71, -74.07, at(0)));
    vehicle.addPosition(position(4.72, -74.08, at(10)));

    expect(vehicle.lastPosition?.lat).toBe(4.72);
  });
});
