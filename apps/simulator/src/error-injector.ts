import { config } from "./config.js";
import type { GpsPayload } from "./vehicle.js";

type Corruption = (payload: GpsPayload) => Record<string, unknown>;

const corruptions: Corruption[] = [
  ({ vehicle_id: _omit, ...rest }) => rest,
  (p) => ({ ...p, lat: 999 }),
  (p) => ({ ...p, lng: -999 }),
  (p) => ({ ...p, timestamp: "not-a-date" }),
  (p) => ({ ...p, vehicle_id: "" }),
  (p) => ({ ...p, lat: "abc" }),
];

export function maybeCorrupt(payload: GpsPayload): {
  body: Record<string, unknown>;
  corrupted: boolean;
} {
  if (Math.random() >= config.invalidRate) {
    return { body: { ...payload }, corrupted: false };
  }
  const pick = corruptions[Math.floor(Math.random() * corruptions.length)];
  return { body: pick(payload), corrupted: true };
}
