import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { RegisterPositionUseCase } from '../../application/use-cases/register-position.use-case';
import { CreatePositionDto } from '../dtos/create-position.dto';

@Controller('gps')
export class GpsController {
  constructor(private readonly registerPosition: RegisterPositionUseCase) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() dto: CreatePositionDto): Promise<{ message: string }> {
    await this.registerPosition.execute({
      vehicleId: dto.vehicle_id,
      lat: dto.lat,
      lng: dto.lng,
      timestamp: dto.timestamp,
    });
    return { message: 'Position stored' };
  }
}
