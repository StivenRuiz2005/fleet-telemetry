import { Module } from '@nestjs/common';
import { RegisterPositionUseCase } from './application/use-cases/register-position.use-case';
import { POSITION_REPOSITORY } from './domain/repositories/position.repository';
import { InMemoryPositionRepository } from './infrastructure/persistence/in-memory-position.repository';
import { GpsController } from './presentation/controllers/gps.controller';

@Module({
  controllers: [GpsController],
  providers: [
    RegisterPositionUseCase,
    { provide: POSITION_REPOSITORY, useClass: InMemoryPositionRepository },
  ],
})
export class AppModule {}
