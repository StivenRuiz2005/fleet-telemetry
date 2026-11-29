export const config = {
  apiUrl: process.env.API_URL ?? "http://localhost:3000",
  minIntervalMs: 3000,
  maxIntervalMs: 5000,
  invalidRate: 0.1,
  // Bogotá
  latRange: { min: 4.6, max: 4.75 },
  lngRange: { min: -74.2, max: -73.95 },
  moveDelta: 0.0008,
} as const;
