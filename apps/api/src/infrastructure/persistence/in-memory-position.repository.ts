import { Injectable } from '@nestjs/common';
import { Position } from '../../domain/entities/position.entity';
import { PositionRepository } from '../../domain/repositories/position.repository';

@Injectable()
export class InMemoryPositionRepository implements PositionRepository {
  private readonly positions: Position[] = [];

  async save(position: Position): Promise<void> {
    this.positions.push(position);
  }
}
