import { Inject, Injectable } from '@nestjs/common';
import { Position } from '../../domain/entities/position.entity';
import { POSITION_REPOSITORY } from '../../domain/repositories/position.repository';
import type { PositionRepository } from '../../domain/repositories/position.repository';

export interface RegisterPositionInput {
  vehicleId: string;
  lat: number;
  lng: number;
  timestamp: string;
}

@Injectable()
export class RegisterPositionUseCase {
  constructor(
    @Inject(POSITION_REPOSITORY)
    private readonly positionRepository: PositionRepository,
  ) {}

  async execute(input: RegisterPositionInput): Promise<void> {
    const position = new Position(
      input.vehicleId,
      input.lat,
      input.lng,
      new Date(input.timestamp),
    );
    await this.positionRepository.save(position);
  }
}
