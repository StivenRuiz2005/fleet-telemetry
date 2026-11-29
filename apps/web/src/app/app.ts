import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { VehicleApiService } from './core/vehicle-api.service';
import { VehicleList } from './features/vehicle-list/vehicle-list';

@Component({
  selector: 'app-root',
  imports: [VehicleList],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  private readonly api = inject(VehicleApiService);
  protected readonly vehicles = toSignal(this.api.getAll(), { initialValue: [] });
}
