import { sendPosition } from "./api-client.js";
import { config } from "./config.js";
import { maybeCorrupt } from "./error-injector.js";
import { randomBetween } from "./random.js";
import { SimulatedVehicle } from "./vehicle.js";

const fleet = [
  new SimulatedVehicle("VH-001", "moving"),
  new SimulatedVehicle("VH-002", "stopped"),
  new SimulatedVehicle("VH-003", "intermittent"),
  new SimulatedVehicle("VH-004", "moving"),
];

const startedAt = Date.now();

async function tick(vehicle: SimulatedVehicle): Promise<void> {
  if (!vehicle.shouldTransmit(Date.now() - startedAt)) {
    console.log(`[${vehicle.id}] silent (simulating signal loss)`);
    return;
  }

  const { body, corrupted } = maybeCorrupt(vehicle.nextPayload());

  try {
    const { status } = await sendPosition(body);
    const tag = corrupted ? "INVALID" : "valid  ";
    console.log(`[${vehicle.id}] ${tag} -> HTTP ${status}`);
  } catch (error) {
    console.error(`[${vehicle.id}] request failed:`, (error as Error).message);
  }
}

function schedule(vehicle: SimulatedVehicle): void {
  const delay = randomBetween(config.minIntervalMs, config.maxIntervalMs);
  setTimeout(async () => {
    await tick(vehicle);
    schedule(vehicle);
  }, delay);
}

console.log(`Simulator started. Target: ${config.apiUrl}`);
fleet.forEach(schedule);
