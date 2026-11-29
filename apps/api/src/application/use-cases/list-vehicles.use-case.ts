import { Inject, Injectable } from '@nestjs/common';
import { VEHICLE_REPOSITORY } from '../../domain/repositories/vehicle.repository';
import {
  toVehicleSummary,
  VehicleSummary,
} from '../mappers/vehicle-summary.mapper';
import type { VehicleRepository } from '../../domain/repositories/vehicle.repository';

@Injectable()
export class ListVehiclesUseCase {
  constructor(
    @Inject(VEHICLE_REPOSITORY)
    private readonly vehicleRepository: VehicleRepository,
  ) {}

  async execute(now: Date = new Date()): Promise<VehicleSummary[]> {
    const vehicles = await this.vehicleRepository.findAll();

    return vehicles
      .map((vehicle) => toVehicleSummary(vehicle, now))
      .filter((summary): summary is VehicleSummary => summary !== undefined);
  }
}
