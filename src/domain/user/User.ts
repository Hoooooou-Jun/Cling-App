export class User {
  constructor(
    public readonly id: string,
    public readonly nickname: string,
    public readonly email: string | null,
    public readonly profileImageUrl: string | null,
    public readonly location: string | null,
    public readonly bikeModel: string | null,
    public readonly provider: 'google' | 'apple',
    public readonly createdAt: string,
    public readonly updatedAt: string,
  ) {}
}
