export class Position {
  constructor(
    public readonly vehicleId: string,
    public readonly lat: number,
    public readonly lng: number,
    public readonly timestamp: Date,
    public readonly receivedAt: Date = new Date(),
  ) {}
}
