import { config } from "./config.js";
import { clamp, randomBetween, randomDelta } from "./random.js";

export type Behavior = "moving" | "stopped" | "intermittent";

export interface GpsPayload {
  vehicle_id: string;
  lat: number;
  lng: number;
  timestamp: string;
}

export class SimulatedVehicle {
  private lat = randomBetween(config.latRange.min, config.latRange.max);
  private lng = randomBetween(config.lngRange.min, config.lngRange.max);

  constructor(
    public readonly id: string,
    private readonly behavior: Behavior,
  ) {}

  // Un vehículo "intermittent" deja de transmitir en ventanas de tiempo.
  shouldTransmit(elapsedMs: number): boolean {
    if (this.behavior !== "intermittent") return true;
    const cycleMs = 4 * 60 * 1000;
    const silentFromMs = 60 * 1000;
    const silentUntilMs = silentFromMs + 3 * 60 * 1000;
    const position = elapsedMs % cycleMs;
    return !(position >= silentFromMs && position < silentUntilMs);
  }

  nextPayload(): GpsPayload {
    if (this.behavior !== "stopped") this.move();
    return {
      vehicle_id: this.id,
      lat: this.lat,
      lng: this.lng,
      timestamp: new Date().toISOString(),
    };
  }

  private move(): void {
    this.lat = clamp(
      this.lat + randomDelta(config.moveDelta),
      config.latRange.min,
      config.latRange.max,
    );
    this.lng = clamp(
      this.lng + randomDelta(config.moveDelta),
      config.lngRange.min,
      config.lngRange.max,
    );
  }
}
