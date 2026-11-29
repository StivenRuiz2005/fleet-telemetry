import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { VehicleApiService } from './core/vehicle-api.service';
import { VehicleStore } from './core/vehicle-store.service';
import { VehicleList } from './features/vehicle-list/vehicle-list';
import { VehicleMap } from './features/vehicle-map/vehicle-map';
import { LastUpdate } from './features/last-update/last-update';

@Component({
  selector: 'app-root',
  imports: [VehicleList, VehicleMap, LastUpdate],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly store = inject(VehicleStore);
  constructor() {
    this.store.startPolling();
  }
}
