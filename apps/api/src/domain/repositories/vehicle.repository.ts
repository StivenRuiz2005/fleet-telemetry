import { Vehicle } from '../entities/vehicle.entity';

export interface VehicleRepository {
  findAll(): Promise<Vehicle[]>;
  findById(id: string): Promise<Vehicle | undefined>;
  save(vehicle: Vehicle): Promise<void>;
  delete(id: string): Promise<boolean>;
}

export const VEHICLE_REPOSITORY = Symbol('VEHICLE_REPOSITORY');
