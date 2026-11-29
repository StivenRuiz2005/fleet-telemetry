import { VehicleNotFoundError } from '../../domain/errors/vehicle-not-found.error';
import { InMemoryVehicleRepository } from '../../infrastructure/persistence/in-memory-vehicle.repository';
import { DeleteVehicleUseCase } from './delete-vehicle.use-case';
import { GetVehicleUseCase } from './get-vehicle.use-case';
import { ListVehiclesUseCase } from './list-vehicles.use-case';
import { RegisterPositionUseCase } from './register-position.use-case';

describe('Vehicle use cases', () => {
  let repository: InMemoryVehicleRepository;
  let register: RegisterPositionUseCase;
  let list: ListVehiclesUseCase;
  let get: GetVehicleUseCase;
  let remove: DeleteVehicleUseCase;

  const input = (vehicleId: string, lat = 4.71) => ({
    vehicleId,
    lat,
    lng: -74.07,
    timestamp: '2026-01-01T10:00:00Z',
  });

  beforeEach(() => {
    repository = new InMemoryVehicleRepository();
    register = new RegisterPositionUseCase(repository);
    list = new ListVehiclesUseCase(repository);
    get = new GetVehicleUseCase(repository);
    remove = new DeleteVehicleUseCase(repository);
  });

  it('returns an empty list when there are no vehicles', async () => {
    expect(await list.execute()).toEqual([]);
  });

  it('creates a vehicle on its first position and lists it', async () => {
    await register.execute(input('VH-001'));

    const vehicles = await list.execute();

    expect(vehicles).toHaveLength(1);
    expect(vehicles[0].vehicle_id).toBe('VH-001');
    expect(vehicles[0].last_lat).toBe(4.71);
  });

  it('reuses the same vehicle for later positions', async () => {
    await register.execute(input('VH-001', 4.71));
    await register.execute(input('VH-001', 4.72));

    const vehicles = await list.execute();

    expect(vehicles).toHaveLength(1);
    expect(vehicles[0].last_lat).toBe(4.72);
  });

  it('gets an existing vehicle', async () => {
    await register.execute(input('VH-001'));

    expect((await get.execute('VH-001')).vehicle_id).toBe('VH-001');
  });

  it('throws VehicleNotFoundError when getting a missing vehicle', async () => {
    await expect(get.execute('NOPE')).rejects.toBeInstanceOf(
      VehicleNotFoundError,
    );
  });

  it('deletes an existing vehicle', async () => {
    await register.execute(input('VH-001'));

    await remove.execute('VH-001');

    expect(await list.execute()).toEqual([]);
  });

  it('throws VehicleNotFoundError when deleting a missing vehicle', async () => {
    await expect(remove.execute('NOPE')).rejects.toBeInstanceOf(
      VehicleNotFoundError,
    );
  });
});
