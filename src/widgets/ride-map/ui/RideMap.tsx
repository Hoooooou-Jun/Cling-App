import { useRideStore } from "@features/ride-tracking";
import Mapbox from "@rnmapbox/maps";
import * as turf from "@turf/turf";
import React from "react";
import { Platform, StyleSheet, Text, View } from "react-native";

const MAPBOX_TOKEN = process.env.EXPO_PUBLIC_MAPBOX_KEY ?? "";
console.log(
  "[RideMap] Mapbox token:",
  MAPBOX_TOKEN ? `${MAPBOX_TOKEN.substring(0, 25)}...` : "❌ EMPTY",
);
Mapbox.setAccessToken(MAPBOX_TOKEN);

// 기본 좌표: 인천 부평 (위치 데이터가 아직 없을 때 표시)
const DEFAULT_CENTER: [number, number] = [126.7218, 37.5075];

export function RideMap() {
  const locations = useRideStore((state) => state.locations);
  const status = useRideStore((state) => state.status);

  // 현재 위치 좌표 (배열의 마지막)
  const currentLocation =
    locations.length > 0 ? locations[locations.length - 1] : null;
  const center: [number, number] = currentLocation
    ? [currentLocation.longitude, currentLocation.latitude]
    : DEFAULT_CENTER;

  // Turf.js LineString 생성
  const routeFeature = React.useMemo(() => {
    if (locations.length < 2) return null;
    const coords = locations.map((loc) => [loc.longitude, loc.latitude]);
    return turf.lineString(coords);
  }, [locations]);

  if (!MAPBOX_TOKEN) {
    return (
      <View
        style={[
          styles.container,
          { justifyContent: "center", alignItems: "center" },
        ]}
      >
        <Text style={{ color: "#ff4444", fontSize: 14 }}>
          Mapbox 토큰이 없습니다. .env를 확인해주세요.
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Mapbox.MapView
        style={styles.map}
        styleURL={Mapbox.StyleURL.Dark}
        zoomEnabled
        scrollEnabled
        rotateEnabled={false}
        pitchEnabled={false}
        logoEnabled={false}
        attributionEnabled={false}
        scaleBarEnabled={false}
      >
        <Mapbox.Camera
          defaultSettings={{
            centerCoordinate: center,
            zoomLevel: 16,
          }}
          animationMode="flyTo"
          animationDuration={1000}
          followUserLocation={status === "recording"}
        />

        {/* 현재 사용자 로케이션 퍽 활성화 */}
        <Mapbox.UserLocation showsUserHeadingIndicator />

        {/* 주행 경로 그리기 */}
        {routeFeature && (
          <Mapbox.ShapeSource id="routeSource" shape={routeFeature}>
            <Mapbox.LineLayer
              id="routeLine"
              style={{
                lineColor: "#0E52FF",
                lineWidth: 5,
                lineJoin: "round",
                lineCap: "round",
              }}
            />
          </Mapbox.ShapeSource>
        )}
      </Mapbox.MapView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    // Android에서 overflow:'hidden' + borderRadius 조합이 GLSurfaceView 렌더링을 막음
    ...(Platform.OS === "ios" ? { borderRadius: 20, overflow: "hidden" } : {}),
  },
  map: {
    flex: 1,
  },
});
