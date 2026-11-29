import { Inject, Injectable } from '@nestjs/common';
import { Position } from '../../domain/entities/position.entity';
import { Vehicle } from '../../domain/entities/vehicle.entity';
import { VEHICLE_REPOSITORY } from '../../domain/repositories/vehicle.repository';
import type { VehicleRepository } from '../../domain/repositories/vehicle.repository';

export interface RegisterPositionInput {
  vehicleId: string;
  lat: number;
  lng: number;
  timestamp: string;
}

@Injectable()
export class RegisterPositionUseCase {
  constructor(
    @Inject(VEHICLE_REPOSITORY)
    private readonly vehicleRepository: VehicleRepository,
  ) {}

  async execute(input: RegisterPositionInput): Promise<void> {
    const vehicle =
      (await this.vehicleRepository.findById(input.vehicleId)) ??
      new Vehicle(input.vehicleId);

    vehicle.addPosition(
      new Position(
        input.vehicleId,
        input.lat,
        input.lng,
        new Date(input.timestamp),
      ),
    );

    await this.vehicleRepository.save(vehicle);
  }
}
