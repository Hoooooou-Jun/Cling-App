import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useMemo } from "react";
import { Alert, Pressable, Text, View } from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";

import type { TrackRideUseCase } from "@features/ride-tracking";
import { useRideHistoryStore, useRideStore } from "@features/ride-tracking";
import { textStyles } from "@shared/constants/font";
import { container } from "@shared/di/container";
import { RideMap } from "@widgets/ride-map";
import { rideStyles } from "./rideStyles";

function formatSpeed(value: number) {
  return value.toFixed(1);
}

function formatDistance(meters: number) {
  return (meters / 1000).toFixed(1);
}

function formatDuration(seconds: number) {
  const hrs = Math.floor(seconds / 3600)
    .toString()
    .padStart(2, "0");
  const mins = Math.floor((seconds % 3600) / 60)
    .toString()
    .padStart(2, "0");
  const secs = Math.floor(seconds % 60)
    .toString()
    .padStart(2, "0");

  return `${hrs}:${mins}:${secs}`;
}

export default function RideScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const status = useRideStore((state) => state.status);
  const distance = useRideStore((state) => state.distance);
  const duration = useRideStore((state) => state.duration);
  const currentSpeed = useRideStore((state) => state.currentSpeed);
  const isAutoPaused = useRideStore((state) => state.isAutoPaused);
  const tickDuration = useRideStore((state) => state.tickDuration);

  const averageSpeed = duration > 0 ? (distance / duration) * 3.6 : 0; // m/s to km/h

  const useCase = useMemo(
    () => container.resolve<TrackRideUseCase>("TrackRideUseCase"),
    [],
  );

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (status === "recording" && !isAutoPaused) {
      interval = setInterval(() => {
        tickDuration(1);
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [status, isAutoPaused, tickDuration]);

  const handleStart = async () => {
    try {
      await useCase.startRide();
    } catch (e: any) {
      Alert.alert("오류", e.message);
    }
  };

  const handleTogglePause = async () => {
    if (status === "recording") {
      await useCase.pauseRideManually();
    } else if (status === "paused") {
      await useCase.resumeRideManually();
    }
  };

  const handleStop = async () => {
    // 먼저 결과 데이터를 캡처
    const state = useRideStore.getState();
    const resultDistance = formatDistance(distance);
    const resultSpeed = formatSpeed(averageSpeed);
    const resultDuration = formatDuration(duration);
    const distanceKm = distance / 1000;
    const maxSpeedKmh = (state.maxSpeed ?? 0) * 3.6;

    // 고도 상승량 계산: GPS 좌표의 altitude 변화 합산
    let elevationGain = 0;
    const locs = state.locations;
    for (let i = 1; i < locs.length; i++) {
      const prev = locs[i - 1].altitude;
      const curr = locs[i].altitude;
      if (prev != null && curr != null && curr > prev) {
        elevationGain += curr - prev;
      }
    }

    // 주행 기록을 로컬 히스토리에 저장
    const now = new Date();
    const dayNames = ["일요일", "월요일", "화요일", "수요일", "목요일", "금요일", "토요일"];
    const ampm = now.getHours() < 12 ? "오전" : "오후";
    const hours = now.getHours() % 12 || 12;
    const dateLabel = `${now.getMonth() + 1}월 ${now.getDate()}일 · ${dayNames[now.getDay()]} ${ampm} ${hours}:${now.getMinutes().toString().padStart(2, "0")}`;

    // 경로 좌표를 저장 (매 5번째 좌표만 저장하여 용량 절약)
    const routeCoordinates: [number, number][] = locs
      .filter((_, i) => i % 5 === 0 || i === locs.length - 1)
      .map((loc) => [loc.longitude, loc.latitude]);

    useRideHistoryStore.getState().addEntry({
      id: `ride-${Date.now()}`,
      routeName: "주행 기록",
      dateLabel,
      duration: resultDuration,
      distance: parseFloat(distanceKm.toFixed(1)),
      averageSpeed: parseFloat(resultSpeed),
      maxSpeed: parseFloat(maxSpeedKmh.toFixed(1)),
      elevationGain: Math.round(elevationGain),
      durationSeconds: duration,
      timestamp: Date.now(),
      routeCoordinates,
    });

    await useCase.stopRide();
    // 상태 초기화 (다음 주행을 위해)
    useRideStore.getState().resetRide();

    router.replace({
      pathname: "/ride/result",
      params: {
        distance: resultDistance,
        averageSpeed: resultSpeed,
        duration: resultDuration,
      },
    });
  };

  return (
    <SafeAreaView
      style={[rideStyles.screen, { paddingTop: Math.max(insets.top, 20) }]}
    >
      <View style={rideStyles.container}>
        <View style={rideStyles.metricGrid}>
          <View style={rideStyles.currentSpeedCard}>
            <Text style={[textStyles.caption, rideStyles.metricLabel]}>
              현재 속도 {isAutoPaused && "(자동 정지됨)"}
            </Text>
            <Text style={rideStyles.currentSpeedValue}>
              {formatSpeed((currentSpeed ?? 0) * 3.6)}
            </Text>
            <Text style={rideStyles.metricUnit}>km/h</Text>
          </View>

          <View style={rideStyles.secondaryRow}>
            <View style={rideStyles.secondaryCard}>
              <Text style={[textStyles.caption, rideStyles.metricLabel]}>
                평균 속도
              </Text>
              <Text style={rideStyles.secondaryValue}>
                {formatSpeed(averageSpeed)}
              </Text>
              <Text style={rideStyles.metricUnit}>km/h</Text>
            </View>
            <View style={rideStyles.secondaryCard}>
              <Text style={[textStyles.caption, rideStyles.metricLabel]}>
                주행 거리
              </Text>
              <Text style={rideStyles.secondaryValue}>
                {formatDistance(distance)}
              </Text>
              <Text style={rideStyles.metricUnit}>km</Text>
            </View>
          </View>
        </View>

        <View style={rideStyles.timerCard}>
          <Ionicons name="time-outline" size={20} color="white" />
          <Text style={rideStyles.timerText}>{formatDuration(duration)}</Text>
        </View>

        <View style={[rideStyles.map, { backgroundColor: "#1C1C1E" }]}>
          <RideMap />
        </View>
      </View>

      <View
        style={[
          rideStyles.footer,
          { paddingBottom: Math.max(insets.bottom, 24) },
        ]}
      >
        {status === "idle" || status === "finished" ? (
          <Pressable
            style={[
              rideStyles.controlButton,
              rideStyles.stopButton,
              { flex: 1, backgroundColor: "#0E52FF" },
            ]}
            onPress={handleStart}
          >
            <Ionicons
              name="play"
              size={24}
              color="white"
              style={{ marginBottom: 4 }}
            />
            <Text style={[rideStyles.controlLabel, { color: "white" }]}>
              시작
            </Text>
          </Pressable>
        ) : (
          <>
            <Pressable
              style={[rideStyles.controlButton, rideStyles.pauseButton]}
              onPress={handleTogglePause}
            >
              <Ionicons
                name={status === "paused" ? "play" : "pause"}
                size={24}
                color="white"
                style={{ marginBottom: 4 }}
              />
              <Text style={rideStyles.controlLabel}>
                {status === "paused" ? "재개" : "일시정지"}
              </Text>
            </Pressable>

            <Pressable
              style={[rideStyles.controlButton, rideStyles.stopButton]}
              onPress={handleStop}
            >
              <Ionicons
                name="stop"
                size={24}
                color="white"
                style={{ marginBottom: 4 }}
              />
              <Text style={rideStyles.controlLabel}>종료</Text>
            </Pressable>
          </>
        )}
      </View>
    </SafeAreaView>
  );
}
