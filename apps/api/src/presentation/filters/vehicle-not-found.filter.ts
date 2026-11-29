import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpStatus,
} from '@nestjs/common';
import { Response } from 'express';
import { VehicleNotFoundError } from '../../domain/errors/vehicle-not-found.error';

@Catch(VehicleNotFoundError)
export class VehicleNotFoundFilter implements ExceptionFilter {
  catch(exception: VehicleNotFoundError, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<Response>();

    response.status(HttpStatus.NOT_FOUND).json({
      statusCode: HttpStatus.NOT_FOUND,
      message: 'Vehículo no encontrado',
      error: 'Not Found',
      detail: exception.message,
    });
  }
}
