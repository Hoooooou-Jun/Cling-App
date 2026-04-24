export type RideCoordinate = {
  latitude: number;
  longitude: number;
  altitude?: number | null;
  speed?: number | null; // in m/s
  timestamp: number; // in ms
};

export interface ILocationService {
  /**
   * Requests foreground and background location permissions.
   * Returns true if both are granted.
   */
  requestPermissionsAsync(): Promise<boolean>;

  /**
   * Starts tracking location in the foreground and background.
   */
  startLocationTrackingAsync(): Promise<void>;

  /**
   * Stops tracking location.
   */
  stopLocationTrackingAsync(): Promise<void>;
}
