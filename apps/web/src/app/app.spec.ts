import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { App } from './app';
import { VehicleStore } from './core/vehicle-store.service';
import { buildVehicle } from './core/vehicle.fixtures';

describe('App', () => {
  const startPolling = vi.fn();

  beforeEach(async () => {
    startPolling.mockClear();

    await TestBed.configureTestingModule({
      imports: [App],
      providers: [
        {
          provide: VehicleStore,
          useValue: {
            vehicles: signal([buildVehicle()]),
            lastUpdate: signal(new Date()),
            error: signal(false),
            startPolling,
          },
        },
      ],
    }).compileComponents();
  });

  it('starts polling when created', () => {
    TestBed.createComponent(App);

    expect(startPolling).toHaveBeenCalledTimes(1);
  });

  it('renders the dashboard title and the vehicle list', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;

    expect(element.querySelector('h1')?.textContent).toContain('Monitoreo de flota');
    expect(element.querySelector('app-vehicle-list')?.textContent).toContain('VH-001');
  });
});
