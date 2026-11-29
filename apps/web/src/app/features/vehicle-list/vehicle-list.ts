import { DatePipe } from '@angular/common';
import { Component, input } from '@angular/core';
import { Vehicle, VehicleStatus } from '../../core/vehicle.model';

const STATUS_CLASS: Record<VehicleStatus, string> = {
  'En movimiento': 'moving',
  Detenido: 'stopped',
  'Sin señal': 'no-signal',
};

@Component({
  selector: 'app-vehicle-list',
  imports: [DatePipe],
  templateUrl: './vehicle-list.html',
  styleUrl: './vehicle-list.css',
})
export class VehicleList {
  readonly vehicles = input.required<Vehicle[]>();

  statusClass(status: VehicleStatus): string {
    return STATUS_CLASS[status];
  }
}
