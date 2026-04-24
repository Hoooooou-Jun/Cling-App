// Public API for ride entity
export {
    ExpoLocationService,
    RIDE_LOCATION_TASK
} from "./api/ExpoLocationService";
export { RideRepository } from "./api/RideRepository";
export { mockRideHistory } from "./lib/mockRideHistory";
export type { RideHistoryEntry } from "./lib/mockRideHistory";
export type {
    ILocationService,
    RideCoordinate
} from "./model/ILocationService";
export type { IRideRepository } from "./model/IRideRepository";
export { Ride } from "./model/Ride";

