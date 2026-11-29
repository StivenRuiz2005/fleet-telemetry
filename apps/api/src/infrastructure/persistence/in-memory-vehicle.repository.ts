import { Injectable } from '@nestjs/common';
import { Vehicle } from '../../domain/entities/vehicle.entity';
import { VehicleRepository } from '../../domain/repositories/vehicle.repository';

@Injectable()
export class InMemoryVehicleRepository implements VehicleRepository {
  private readonly vehicles = new Map<string, Vehicle>();

  async findAll(): Promise<Vehicle[]> {
    return [...this.vehicles.values()];
  }

  async findById(id: string): Promise<Vehicle | undefined> {
    return this.vehicles.get(id);
  }

  async save(vehicle: Vehicle): Promise<void> {
    this.vehicles.set(vehicle.id, vehicle);
  }

  async delete(id: string): Promise<boolean> {
    return this.vehicles.delete(id);
  }
}
