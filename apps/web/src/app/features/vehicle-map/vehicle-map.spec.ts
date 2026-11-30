import { ComponentFixture, TestBed } from '@angular/core/testing';
import { buildVehicle } from '../../core/vehicle.fixtures';
import { Vehicle } from '../../core/vehicle.model';
import { VehicleMap } from './vehicle-map';

describe('VehicleMap', () => {
  let fixture: ComponentFixture<VehicleMap>;

  const markerCount = (): number =>
    (fixture.nativeElement as HTMLElement).querySelectorAll('.vehicle-marker').length;

  const update = async (vehicles: Vehicle[]): Promise<void> => {
    fixture.componentRef.setInput('vehicles', vehicles);
    await fixture.whenStable();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [VehicleMap] }).compileComponents();
    fixture = TestBed.createComponent(VehicleMap);
  });

  it('draws one marker per vehicle', async () => {
    await update([buildVehicle({ vehicle_id: 'VH-001' }), buildVehicle({ vehicle_id: 'VH-002' })]);

    expect(markerCount()).toBe(2);
  });

  it('reuses the marker when the same vehicle moves', async () => {
    await update([buildVehicle({ last_lat: 4.7 })]);
    await update([buildVehicle({ last_lat: 4.71 })]);

    expect(markerCount()).toBe(1);
  });

  it('removes the marker of a vehicle that is no longer reported', async () => {
    await update([buildVehicle({ vehicle_id: 'VH-001' }), buildVehicle({ vehicle_id: 'VH-002' })]);
    await update([buildVehicle({ vehicle_id: 'VH-001' })]);

    expect(markerCount()).toBe(1);
  });
});
