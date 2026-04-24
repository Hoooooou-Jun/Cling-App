import { Ionicons } from "@expo/vector-icons";
import { useMemo } from "react";
import { Pressable, Text, View } from "react-native";

import type { RideHistoryEntry } from "@entities/ride";
import { textStyles } from "@shared/constants/font";
import { homeTabStyles } from "./HomeTab.styles";

type MetricBlockProps = {
  label: string;
  value: string;
};

type HomeTabProps = {
  onStartRide: () => void;
  rideHistory: RideHistoryEntry[];
  onViewWeeklySummary: () => void;
  onViewFullHistory: () => void;
  onSelectRide: (rideId: string) => void;
};

const DAY_LABELS = ["일", "월", "화", "수", "목", "금", "토"];

function parseDurationToSeconds(duration: string): number {
  const parts = duration.split(":").map(Number);
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  return 0;
}

function getRideSeconds(r: RideHistoryEntry): number {
  if (r.durationSeconds && r.durationSeconds > 0) return r.durationSeconds;
  return parseDurationToSeconds(r.duration);
}

function getWeeklyStats(history: RideHistoryEntry[]) {
  const now = Date.now();
  const sevenDaysAgo = now - 7 * 86400000;
  const thisWeek = history.filter(
    (r) => (r.timestamp ?? 0) >= sevenDaysAgo,
  );

  const totalDistance = thisWeek.reduce((s, r) => s + r.distance, 0);
  const totalSeconds = thisWeek.reduce(
    (s, r) => s + getRideSeconds(r),
    0,
  );

  // 거리 가중 평균 속도
  const avgSpeed =
    totalDistance > 0
      ? thisWeek.reduce((s, r) => s + r.averageSpeed * r.distance, 0) /
        totalDistance
      : 0;

  const hours = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const timeLabel =
    hours > 0
      ? `${hours}:${mins.toString().padStart(2, "0")}h`
      : `${mins}분`;

  return { totalDistance, timeLabel, avgSpeed };
}

function getDailyDistances(
  history: RideHistoryEntry[],
): { day: string; distance: number }[] {
  const result: { day: string; distance: number }[] = [];
  const now = new Date();

  for (let i = 6; i >= 0; i--) {
    const date = new Date(now.getTime() - i * 86400000);
    const dayStart = new Date(
      date.getFullYear(),
      date.getMonth(),
      date.getDate(),
    ).getTime();
    const dayEnd = dayStart + 86400000;

    const dayDistance = history
      .filter(
        (r) =>
          (r.timestamp ?? 0) >= dayStart && (r.timestamp ?? 0) < dayEnd,
      )
      .reduce((s, r) => s + r.distance, 0);

    result.push({
      day: DAY_LABELS[date.getDay()],
      distance: dayDistance,
    });
  }

  return result;
}

export default function HomeTab({
  onStartRide,
  rideHistory,
  onViewWeeklySummary,
  onViewFullHistory,
  onSelectRide,
}: HomeTabProps) {
  const weekly = useMemo(() => getWeeklyStats(rideHistory), [rideHistory]);
  const dailyData = useMemo(
    () => getDailyDistances(rideHistory),
    [rideHistory],
  );
  const maxDist = Math.max(...dailyData.map((d) => d.distance), 1);

  return (
    <View style={homeTabStyles.container}>
      <View style={homeTabStyles.sectionHeader}>
        <Text style={[textStyles.h3, { color: "#11181C" }]}>주간 요약</Text>
        <Pressable accessibilityRole="button" onPress={onViewWeeklySummary}>
          <Text style={[textStyles.caption, { color: "#687076" }]}>
            자세히 보기
          </Text>
        </Pressable>
      </View>

      <View style={homeTabStyles.metricCard}>
        <View style={homeTabStyles.metricRow}>
          <MetricBlock
            label="거리"
            value={`${weekly.totalDistance.toFixed(1)}km`}
          />
          <MetricBlock label="시간" value={weekly.timeLabel} />
          <MetricBlock
            label="평균속도"
            value={`${weekly.avgSpeed.toFixed(1)}km/h`}
          />
        </View>

        {/* 요일별 바 그래프 */}
        <View style={homeTabStyles.graphContainer}>
          {dailyData.map((item, idx) => {
            const barHeight =
              maxDist > 0 ? (item.distance / maxDist) * 80 : 0;
            const isToday = idx === 6;
            return (
              <View key={idx} style={homeTabStyles.barColumn}>
                <Text
                  style={[
                    textStyles.caption,
                    { color: "#9BA1A6", fontSize: 10, marginBottom: 4 },
                  ]}
                >
                  {item.distance > 0 ? `${item.distance.toFixed(1)}` : ""}
                </Text>
                <View style={homeTabStyles.barTrack}>
                  <View
                    style={[
                      homeTabStyles.barFill,
                      {
                        height: Math.max(
                          barHeight,
                          item.distance > 0 ? 6 : 0,
                        ),
                        backgroundColor: isToday
                          ? "#0E52FF"
                          : item.distance > 0
                            ? "#B4D4FF"
                            : "#E8ECF0",
                      },
                    ]}
                  />
                </View>
                <Text
                  style={[
                    textStyles.caption,
                    {
                      color: isToday ? "#0E52FF" : "#9BA1A6",
                      fontWeight: isToday ? "700" : "400",
                      marginTop: 6,
                      fontSize: 11,
                    },
                  ]}
                >
                  {item.day}
                </Text>
              </View>
            );
          })}
        </View>
      </View>

      <Pressable
        style={homeTabStyles.mapCard}
        accessibilityRole="button"
        accessibilityLabel="주행 화면으로 이동"
        onPress={onStartRide}
      >
        <View>
          <Text style={[textStyles.caption, { color: "#9BA1A6" }]}>
            바로 출발
          </Text>
          <Text style={[textStyles.h3, { color: "#11181C", marginTop: 6 }]}>
            주행 시작하기
          </Text>
        </View>
        <View style={homeTabStyles.mapActionIcon}>
          <Ionicons name="arrow-forward" size={18} color="white" />
        </View>
      </Pressable>

      <View style={homeTabStyles.historySection}>
        <View style={homeTabStyles.sectionHeader}>
          <Text style={[textStyles.h3, { color: "#11181C" }]}>최근 주행</Text>
          <Pressable accessibilityRole="button" onPress={onViewFullHistory}>
            <Text style={[textStyles.caption, { color: "#687076" }]}>
              전체 보기
            </Text>
          </Pressable>
        </View>

        <View style={homeTabStyles.historyList}>
          {rideHistory.length === 0 ? (
            <View style={homeTabStyles.emptyState}>
              <Ionicons name="bicycle-outline" size={32} color="#C4C9CF" />
              <Text
                style={[
                  textStyles.body,
                  { color: "#9BA1A6", marginTop: 8 },
                ]}
              >
                아직 주행 기록이 없어요
              </Text>
            </View>
          ) : (
            rideHistory.slice(0, 5).map((ride) => (
              <RideHistoryCard
                key={ride.id}
                ride={ride}
                onPress={() => onSelectRide(ride.id)}
              />
            ))
          )}
        </View>
      </View>
    </View>
  );
}

function MetricBlock({ label, value }: MetricBlockProps) {
  return (
    <View style={{ alignItems: "center", flex: 1 }}>
      <Text style={[textStyles.caption, { color: "#9BA1A6" }]}>{label}</Text>
      <Text
        style={[textStyles.bodySemibold, { color: "#11181C", marginTop: 6 }]}
      >
        {value}
      </Text>
    </View>
  );
}

type RideHistoryCardProps = {
  ride: RideHistoryEntry;
  onPress: () => void;
};

function RideHistoryCard({ ride, onPress }: RideHistoryCardProps) {
  return (
    <Pressable
      accessibilityRole="button"
      style={({ pressed }) => [
        homeTabStyles.historyCard,
        pressed && { opacity: 0.92 },
      ]}
      onPress={onPress}
    >
      <View style={homeTabStyles.historyMeta}>
        <Text style={[textStyles.bodySemibold, { color: "#11181C" }]}>
          {ride.routeName}
        </Text>
        <Text
          style={[textStyles.caption, { color: "#9BA1A6", marginTop: 6 }]}
        >
          {ride.dateLabel}
        </Text>
      </View>
      <View style={homeTabStyles.historyMetricsRow}>
        <HistoryMetric label="거리" value={`${ride.distance.toFixed(1)} km`} />
        <HistoryMetric
          label="평균속도"
          value={`${ride.averageSpeed.toFixed(1)} km/h`}
        />
        <HistoryMetric label="시간" value={ride.duration} />
      </View>
    </Pressable>
  );
}

type HistoryMetricProps = {
  label: string;
  value: string;
};

function HistoryMetric({ label, value }: HistoryMetricProps) {
  return (
    <View style={homeTabStyles.historyMetric}>
      <Text style={[textStyles.caption, { color: "#9BA1A6" }]}>{label}</Text>
      <Text
        style={[textStyles.bodySemibold, { color: "#11181C", marginTop: 4 }]}
      >
        {value}
      </Text>
    </View>
  );
}
