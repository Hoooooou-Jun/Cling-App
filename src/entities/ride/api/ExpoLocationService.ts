import type {
  ILocationService,
  RideCoordinate,
} from "@entities/ride/model/ILocationService";
import type { TrackRideUseCase } from "@features/ride-tracking/model/TrackRideUseCase";
import * as Location from "expo-location";
import * as TaskManager from "expo-task-manager";
import { injectable } from "tsyringe";

export const RIDE_LOCATION_TASK = "RIDE_LOCATION_TASK";

TaskManager.defineTask(RIDE_LOCATION_TASK, async ({ data, error }) => {
  if (error) {
    console.error("Task Manager Error:", error);
    return;
  }
  if (data) {
    const { locations } = data as { locations: Location.LocationObject[] };

    // DI 컨테이너를 지연 로딩 (순환 참조 방지)
    const { container } = require("@shared/di/container") as {
      container: import("tsyringe").DependencyContainer;
    };
    const trackRideUseCase =
      container.resolve<TrackRideUseCase>("TrackRideUseCase");

    locations.forEach((loc) => {
      const coordinate: RideCoordinate = {
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
        altitude: loc.coords.altitude,
        speed: loc.coords.speed,
        timestamp: loc.timestamp,
      };

      trackRideUseCase.processNewLocation(coordinate);
    });
  }
});

@injectable()
export class ExpoLocationService implements ILocationService {
  async requestPermissionsAsync(): Promise<boolean> {
    const { status: foregroundStatus } =
      await Location.requestForegroundPermissionsAsync();
    if (foregroundStatus !== "granted") {
      return false;
    }

    const { status: backgroundStatus } =
      await Location.requestBackgroundPermissionsAsync();
    if (backgroundStatus !== "granted") {
      return false;
    }

    return true;
  }

  async startLocationTrackingAsync(): Promise<void> {
    const hasStarted =
      await Location.hasStartedLocationUpdatesAsync(RIDE_LOCATION_TASK);
    if (!hasStarted) {
      await Location.startLocationUpdatesAsync(RIDE_LOCATION_TASK, {
        accuracy: Location.Accuracy.BestForNavigation,
        timeInterval: 3000, // 3초 주기
        distanceInterval: 1, // 1m 이동 시
        showsBackgroundLocationIndicator: true,
        foregroundService: {
          notificationTitle: "Cling 주행 기록 중",
          notificationBody: "현재 주행 기록을 안전하게 저장하고 있습니다.",
          notificationColor: "#0E52FF",
        },
        pausesUpdatesAutomatically: false, // 커스텀 오토포즈 로직을 쓰므로 네이티브 오토포즈 비활성화
      });
    }
  }

  async stopLocationTrackingAsync(): Promise<void> {
    const hasStarted =
      await Location.hasStartedLocationUpdatesAsync(RIDE_LOCATION_TASK);
    if (hasStarted) {
      await Location.stopLocationUpdatesAsync(RIDE_LOCATION_TASK);
    }
  }
}
