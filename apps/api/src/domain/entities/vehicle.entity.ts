import { Position } from './position.entity';
import { VehicleStatus } from './vehicle-status';

const NO_SIGNAL_AFTER_MS = 2 * 60 * 1000;
const MOVEMENT_WINDOW_MS = 60 * 1000;
const HISTORY_RETENTION_MS = NO_SIGNAL_AFTER_MS;

export class Vehicle {
  private positions: Position[] = [];

  constructor(public readonly id: string) {}

  addPosition(position: Position): void {
    this.positions.push(position);
    this.discardStalePositions(position.receivedAt);
  }

  get lastPosition(): Position | undefined {
    return this.positions[this.positions.length - 1];
  }

  getStatus(now: Date): VehicleStatus {
    const last = this.lastPosition;
    if (!last) return VehicleStatus.NO_SIGNAL;

    if (now.getTime() - last.receivedAt.getTime() > NO_SIGNAL_AFTER_MS) {
      return VehicleStatus.NO_SIGNAL;
    }

    return this.hasMovedRecently(now)
      ? VehicleStatus.MOVING
      : VehicleStatus.STOPPED;
  }

  private hasMovedRecently(now: Date): boolean {
    const last = this.lastPosition!;
    const windowStart = now.getTime() - MOVEMENT_WINDOW_MS;

    return this.positions.some(
      (p) =>
        p.receivedAt.getTime() >= windowStart &&
        (p.lat !== last.lat || p.lng !== last.lng),
    );
  }

  private discardStalePositions(reference: Date): void {
    const cutoff = reference.getTime() - HISTORY_RETENTION_MS;
    this.positions = this.positions.filter(
      (p) => p.receivedAt.getTime() >= cutoff,
    );
  }
}
