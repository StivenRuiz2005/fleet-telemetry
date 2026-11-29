import { Controller, Get } from '@nestjs/common';
import {
  ListVehiclesUseCase,
  VehicleSummary,
} from '../../application/use-cases/list-vehicles.use-case';

@Controller('vehicles')
export class VehiclesController {
  constructor(private readonly listVehicles: ListVehiclesUseCase) {}

  @Get()
  async findAll(): Promise<VehicleSummary[]> {
    return this.listVehicles.execute();
  }
}
