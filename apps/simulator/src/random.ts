export const randomBetween = (min: number, max: number): number =>
  min + Math.random() * (max - min);

export const randomDelta = (maxAbs: number): number =>
  randomBetween(-maxAbs, maxAbs);

export const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));
