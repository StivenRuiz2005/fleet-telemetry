import {
  IsISO8601,
  IsLatitude,
  IsLongitude,
  IsNotEmpty,
  IsNumber,
  IsString,
} from 'class-validator';

export class CreatePositionDto {
  @IsString({ message: 'vehicle_id must be a string' })
  @IsNotEmpty({ message: 'vehicle_id is required and cannot be empty' })
  vehicle_id: string;

  @IsNumber({}, { message: 'lat must be a number' })
  @IsLatitude({ message: 'lat must be a number between -90 and 90' })
  lat: number;

  @IsNumber({}, { message: 'lng must be a number' })
  @IsLongitude({ message: 'lng must be a number between -180 and 180' })
  lng: number;

  @IsISO8601(
    { strict: true },
    { message: 'timestamp must be a valid ISO 8601 date' },
  )
  timestamp: string;
}
