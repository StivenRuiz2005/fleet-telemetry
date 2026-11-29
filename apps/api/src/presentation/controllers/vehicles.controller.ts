import {
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  UseFilters,
} from '@nestjs/common';
import { DeleteVehicleUseCase } from '../../application/use-cases/delete-vehicle.use-case';
import { GetVehicleUseCase } from '../../application/use-cases/get-vehicle.use-case';
import { ListVehiclesUseCase } from '../../application/use-cases/list-vehicles.use-case';
import { VehicleSummary } from '../../application/mappers/vehicle-summary.mapper';
import { VehicleNotFoundFilter } from '../filters/vehicle-not-found.filter';

@Controller('vehicles')
@UseFilters(VehicleNotFoundFilter)
export class VehiclesController {
  constructor(
    private readonly listVehicles: ListVehiclesUseCase,
    private readonly getVehicle: GetVehicleUseCase,
    private readonly deleteVehicle: DeleteVehicleUseCase,
  ) {}

  @Get()
  async findAll(): Promise<VehicleSummary[]> {
    return this.listVehicles.execute();
  }

  @Get(':id')
  async findOne(@Param('id') id: string): Promise<VehicleSummary> {
    return this.getVehicle.execute(id);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id') id: string): Promise<void> {
    await this.deleteVehicle.execute(id);
  }
}
