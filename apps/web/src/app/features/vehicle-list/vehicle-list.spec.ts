import { ComponentFixture, TestBed } from '@angular/core/testing';
import { buildVehicle } from '../../core/vehicle.fixtures';
import { Vehicle } from '../../core/vehicle.model';
import { VehicleList } from './vehicle-list';

describe('VehicleList', () => {
  let fixture: ComponentFixture<VehicleList>;

  const render = async (vehicles: Vehicle[]): Promise<HTMLElement> => {
    fixture.componentRef.setInput('vehicles', vehicles);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [VehicleList] }).compileComponents();
    fixture = TestBed.createComponent(VehicleList);
  });

  it('shows an empty message when there are no vehicles', async () => {
    const element = await render([]);

    expect(element.textContent).toContain('No hay vehículos reportando');
    expect(element.querySelectorAll('.vehicle-card')).toHaveLength(0);
  });

  it('renders one card per vehicle with its id', async () => {
    const element = await render([
      buildVehicle({ vehicle_id: 'VH-001' }),
      buildVehicle({ vehicle_id: 'VH-002' }),
    ]);

    const cards = element.querySelectorAll('.vehicle-card');
    expect(cards).toHaveLength(2);
    expect(cards[1].textContent).toContain('VH-002');
  });

  it.each([
    ['En movimiento', 'moving'],
    ['Detenido', 'stopped'],
    ['Sin señal', 'no-signal'],
  ] as const)('marks the status "%s" with the "%s" class', async (status, cssClass) => {
    const element = await render([buildVehicle({ status })]);

    const badge = element.querySelector('.badge');
    expect(badge?.classList.contains(cssClass)).toBe(true);
    expect(badge?.textContent).toContain(status);
  });
});
