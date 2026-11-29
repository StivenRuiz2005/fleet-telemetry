import { Inject, Injectable } from '@nestjs/common';
import { VehicleNotFoundError } from '../../domain/errors/vehicle-not-found.error';
import { VEHICLE_REPOSITORY } from '../../domain/repositories/vehicle.repository';
import type { VehicleRepository } from '../../domain/repositories/vehicle.repository';

@Injectable()
export class DeleteVehicleUseCase {
  constructor(
    @Inject(VEHICLE_REPOSITORY)
    private readonly vehicleRepository: VehicleRepository,
  ) {}

  async execute(id: string): Promise<void> {
    const deleted = await this.vehicleRepository.delete(id);
    if (!deleted) throw new VehicleNotFoundError(id);
  }
}
