export class Ride {
  constructor(
    public readonly id: string,
    public readonly userId: string,
    public readonly routeName: string,
    public readonly startedAt: string,
    public readonly endedAt: string | null,
    public readonly duration: string,
    public readonly distance: number,
    public readonly averageSpeed: number,
    public readonly maxSpeed: number | null,
    public readonly calories: number | null,
    public readonly createdAt: string,
  ) {}
}
