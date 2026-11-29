import { Position } from '../entities/position.entity';

export interface PositionRepository {
  save(position: Position): Promise<void>;
}

export const POSITION_REPOSITORY = Symbol('POSITION_REPOSITORY');
