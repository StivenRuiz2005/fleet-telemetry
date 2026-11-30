import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { API_URL } from './api.config';
import { VehicleStore } from './vehicle-store.service';
import { buildVehicle } from './vehicle.fixtures';

describe('VehicleStore', () => {
  let store: VehicleStore;
  let http: HttpTestingController;
  const url = `${API_URL}/vehicles`;

  beforeEach(() => {
    vi.useFakeTimers();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    store = TestBed.inject(VehicleStore);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('fetches immediately and stores the vehicles', () => {
    store.startPolling();
    vi.advanceTimersByTime(0);

    http.expectOne(url).flush([buildVehicle()]);

    expect(store.vehicles()).toHaveLength(1);
    expect(store.lastUpdate()).not.toBeNull();
    expect(store.error()).toBe(false);
  });

  it('polls again every 5 seconds', () => {
    store.startPolling();
    vi.advanceTimersByTime(0);
    http.expectOne(url).flush([]);

    vi.advanceTimersByTime(5000);

    http.expectOne(url).flush([buildVehicle({ vehicle_id: 'VH-009' })]);
    expect(store.vehicles()[0].vehicle_id).toBe('VH-009');
  });

  it('keeps the last data, flags the error and keeps polling after a failure', () => {
    store.startPolling();
    vi.advanceTimersByTime(0);
    http.expectOne(url).flush([buildVehicle()]);

    vi.advanceTimersByTime(5000);
    http.expectOne(url).flush('boom', { status: 500, statusText: 'Server Error' });

    expect(store.error()).toBe(true);
    expect(store.vehicles()).toHaveLength(1);

    vi.advanceTimersByTime(5000);
    http.expectOne(url).flush([buildVehicle(), buildVehicle({ vehicle_id: 'VH-002' })]);

    expect(store.error()).toBe(false);
    expect(store.vehicles()).toHaveLength(2);
  });

  it('does not start a new request while the previous one is still pending', () => {
    store.startPolling();
    vi.advanceTimersByTime(0);
    const pending = http.expectOne(url);

    vi.advanceTimersByTime(5000);
    http.expectNone(url);

    pending.flush([]);
  });
});
