import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { VehicleApiService } from './core/vehicle-api.service';
import { VehicleList } from './features/vehicle-list/vehicle-list';
import { VehicleMap } from './features/vehicle-map/vehicle-map';

@Component({
  selector: 'app-root',
  imports: [VehicleList, VehicleMap],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  private readonly api = inject(VehicleApiService);
  protected readonly vehicles = toSignal(this.api.getAll(), { initialValue: [] });
}
