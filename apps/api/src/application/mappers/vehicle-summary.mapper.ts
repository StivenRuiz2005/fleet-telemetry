import { Vehicle } from '../../domain/entities/vehicle.entity';

export interface VehicleSummary {
  vehicle_id: string;
  last_lat: number;
  last_lng: number;
  last_seen: string;
  status: string;
}

export function toVehicleSummary(
  vehicle: Vehicle,
  now: Date,
): VehicleSummary | undefined {
  const last = vehicle.lastPosition;
  if (!last) return undefined;

  return {
    vehicle_id: vehicle.id,
    last_lat: last.lat,
    last_lng: last.lng,
    last_seen: last.receivedAt.toISOString(),
    status: vehicle.getStatus(now),
  };
}
