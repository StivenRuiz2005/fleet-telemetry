import { Module } from '@nestjs/common';
import { ListVehiclesUseCase } from './application/use-cases/list-vehicles.use-case';
import { RegisterPositionUseCase } from './application/use-cases/register-position.use-case';
import { DeleteVehicleUseCase } from './application/use-cases/delete-vehicle.use-case';
import { GetVehicleUseCase } from './application/use-cases/get-vehicle.use-case';
import { VEHICLE_REPOSITORY } from './domain/repositories/vehicle.repository';
import { InMemoryVehicleRepository } from './infrastructure/persistence/in-memory-vehicle.repository';
import { GpsController } from './presentation/controllers/gps.controller';
import { VehiclesController } from './presentation/controllers/vehicles.controller';

@Module({
  controllers: [GpsController, VehiclesController],
  providers: [
    RegisterPositionUseCase,
    ListVehiclesUseCase,
    GetVehicleUseCase,
    DeleteVehicleUseCase,
    { provide: VEHICLE_REPOSITORY, useClass: InMemoryVehicleRepository },
  ],
})
export class AppModule {}
