import type { ILocationService, RideCoordinate } from "@entities/ride";
import { useRideStore } from "@features/ride-tracking/model/useRideStore";
import * as turf from "@turf/turf";
import { inject, injectable } from "tsyringe";

@injectable()
export class TrackRideUseCase {
  constructor(
    @inject("ILocationService") private locationService: ILocationService,
  ) {}

  async startRide() {
    const hasPermission = await this.locationService.requestPermissionsAsync();
    if (!hasPermission) {
      throw new Error(
        "위치 권한이 거부되었습니다. 설정에서 권한을 허용해주세요.",
      );
    }

    useRideStore.getState().resetRide();
    useRideStore.getState().setStatus("recording");

    await this.locationService.startLocationTrackingAsync();
  }

  async stopRide() {
    await this.locationService.stopLocationTrackingAsync();
    useRideStore.getState().setStatus("finished");
  }

  async pauseRideManually() {
    // 수동 일시정지도 처리 가능 (AutoPause와 별개)
    await this.locationService.stopLocationTrackingAsync();
    useRideStore.getState().setStatus("paused");
  }

  async resumeRideManually() {
    useRideStore.getState().setStatus("recording");
    await this.locationService.startLocationTrackingAsync();
  }

  processNewLocation(location: RideCoordinate) {
    const state = useRideStore.getState();
    if (state.status !== "recording") return;

    let deltaDistance = 0;
    if (state.locations.length > 0) {
      const lastLoc = state.locations[state.locations.length - 1];
      const from = turf.point([lastLoc.longitude, lastLoc.latitude]);
      const to = turf.point([location.longitude, location.latitude]);
      // 거리를 km에서 m로 변환
      deltaDistance = turf.distance(from, to, { units: "kilometers" }) * 1000;
    }

    useRideStore.getState().addLocation(location, deltaDistance);
    this.evaluateAutoPause(location);
  }

  private evaluateAutoPause(currentLocation: RideCoordinate) {
    const state = useRideStore.getState();
    const locations = state.locations;
    if (locations.length < 5) return;

    // 최근 3분 이내의 좌표 수집
    const threeMinsAgo = currentLocation.timestamp - 3 * 60 * 1000;
    const recentLocations = locations.filter(
      (loc) => loc.timestamp >= threeMinsAgo,
    );

    if (!state.isAutoPaused && recentLocations.length > 0) {
      // Auto-Pause 진입 판단: 최근 3분간 이동 거리가 50m 미만인가?
      // window의 가장 오래된 좌표와 현재 좌표의 변위(displacement)를 계산
      const oldestInWindow = recentLocations[0];
      const from = turf.point([
        oldestInWindow.longitude,
        oldestInWindow.latitude,
      ]);
      const to = turf.point([
        currentLocation.longitude,
        currentLocation.latitude,
      ]);
      const displacement =
        turf.distance(from, to, { units: "kilometers" }) * 1000;

      // 만약 3분 전체 데이터가 있고, 변위가 50m 미만이면 Auto-Pause 진입
      if (recentLocations.length >= 2 && displacement < 50) {
        // 정확히 3분이 경과했는지 검증 (최초 시작 후 3분 이전엔 일시정지하지 않음)
        const oldestAge = currentLocation.timestamp - oldestInWindow.timestamp;
        if (oldestAge >= 2.5 * 60 * 1000) {
          useRideStore.getState().setAutoPaused(true);
        }
      }
    } else if (state.isAutoPaused) {
      // Auto-Pause 해제 판단: 최근 5개 좌표의 이동 범위가 5m 이상인가?
      const last5 = locations.slice(-5);
      const start = turf.point([last5[0].longitude, last5[0].latitude]);
      const end = turf.point([
        currentLocation.longitude,
        currentLocation.latitude,
      ]);
      const displacement =
        turf.distance(start, end, { units: "kilometers" }) * 1000;

      if (displacement >= 5) {
        useRideStore.getState().setAutoPaused(false);
      }
    }
  }
}
