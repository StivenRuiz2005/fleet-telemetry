import { Inject, Injectable } from '@nestjs/common';
import { VehicleNotFoundError } from '../../domain/errors/vehicle-not-found.error';
import { VEHICLE_REPOSITORY } from '../../domain/repositories/vehicle.repository';
import {
  toVehicleSummary,
  VehicleSummary,
} from '../mappers/vehicle-summary.mapper';
import type { VehicleRepository } from '../../domain/repositories/vehicle.repository';

@Injectable()
export class GetVehicleUseCase {
  constructor(
    @Inject(VEHICLE_REPOSITORY)
    private readonly vehicleRepository: VehicleRepository,
  ) {}

  async execute(id: string, now: Date = new Date()): Promise<VehicleSummary> {
    const vehicle = await this.vehicleRepository.findById(id);
    const summary = vehicle ? toVehicleSummary(vehicle, now) : undefined;

    if (!summary) throw new VehicleNotFoundError(id);
    return summary;
  }
}
