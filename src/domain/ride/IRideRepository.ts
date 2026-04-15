import { Ride } from "./Ride";

export interface IRideRepository {
  getHistory(): Promise<Ride[]>;
  getRideById(id: string): Promise<Ride>;
  startRide(): Promise<Ride>;
  endRide(id: string): Promise<Ride>;
}
