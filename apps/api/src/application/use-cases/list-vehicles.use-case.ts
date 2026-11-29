import { Inject, Injectable } from '@nestjs/common';
import { VEHICLE_REPOSITORY } from '../../domain/repositories/vehicle.repository';
import type { VehicleRepository } from '../../domain/repositories/vehicle.repository';

export interface VehicleSummary {
  vehicle_id: string;
  last_lat: number;
  last_lng: number;
  last_seen: string;
  status: string;
}

@Injectable()
export class ListVehiclesUseCase {
  constructor(
    @Inject(VEHICLE_REPOSITORY)
    private readonly vehicleRepository: VehicleRepository,
  ) {}

  async execute(now: Date = new Date()): Promise<VehicleSummary[]> {
    const vehicles = await this.vehicleRepository.findAll();

    return vehicles.flatMap((vehicle) => {
      const last = vehicle.lastPosition;
      if (!last) return [];
      return [
        {
          vehicle_id: vehicle.id,
          last_lat: last.lat,
          last_lng: last.lng,
          last_seen: last.receivedAt.toISOString(),
          status: vehicle.getStatus(now),
        },
      ];
    });
  }
}
