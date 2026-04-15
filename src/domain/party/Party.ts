export class Party {
  constructor(
    public readonly id: string,
    public readonly title: string,
    public readonly description: string,
    public readonly hostId: string,
    public readonly hostName: string,
    public readonly location: string,
    public readonly scheduledAt: string,
    public readonly maxMembers: number,
    public readonly currentMembers: number,
    public readonly createdAt: string,
  ) {}
}
