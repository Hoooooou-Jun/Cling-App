import { IRideRepository } from '@domain/ride/IRideRepository';
import { Ride } from '@domain/ride/Ride';
import { inject, injectable } from 'tsyringe';

@injectable()
export class GetRideHistoryUseCase {
  constructor(
    @inject('RideRepository') private rideRepository: IRideRepository
  ) {}

  async execute(): Promise<Ride[]> {
    return this.rideRepository.getHistory();
  }
}
