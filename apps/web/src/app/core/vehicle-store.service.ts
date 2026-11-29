import { DestroyRef, Injectable, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { catchError, EMPTY, exhaustMap, timer } from 'rxjs';
import { VehicleApiService } from './vehicle-api.service';
import { Vehicle } from './vehicle.model';

const POLLING_INTERVAL_MS = 5000;

@Injectable({ providedIn: 'root' })
export class VehicleStore {
  private readonly api = inject(VehicleApiService);
  private readonly destroyRef = inject(DestroyRef);

  private readonly _vehicles = signal<Vehicle[]>([]);
  private readonly _lastUpdate = signal<Date | null>(null);
  private readonly _error = signal(false);

  readonly vehicles = this._vehicles.asReadonly();
  readonly lastUpdate = this._lastUpdate.asReadonly();
  readonly error = this._error.asReadonly();

  startPolling(): void {
    timer(0, POLLING_INTERVAL_MS)
      .pipe(
        exhaustMap(() =>
          this.api.getAll().pipe(
            catchError(() => {
              this._error.set(true);
              return EMPTY;
            }),
          ),
        ),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((vehicles) => {
        this._vehicles.set(vehicles);
        this._lastUpdate.set(new Date());
        this._error.set(false);
      });
  }
}
