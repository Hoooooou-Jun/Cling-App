import { IRideRepository, Ride } from "@entities/ride";
import { inject, injectable } from "tsyringe";

@injectable()
export class GetRideHistoryUseCase {
  constructor(
    @inject("RideRepository") private rideRepository: IRideRepository,
  ) {}

  async execute(): Promise<Ride[]> {
    return this.rideRepository.getHistory();
  }
}
