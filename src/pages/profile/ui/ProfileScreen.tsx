import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useMemo } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useRideHistoryStore } from "@features/ride-tracking";
import { textStyles } from "@shared/constants/font";
import { homeStyles } from "../../home/ui/styles";
import { profileStyles } from "./styles";

const QUICK_ACTIONS = [
  {
    icon: "bicycle",
    label: "장비 관리",
    description: "내 자전거, 컴포넌트 기록",
  },
  { icon: "medal", label: "도전과제", description: "이번 달 챌린지 확인" },
  {
    icon: "analytics",
    label: "퍼포먼스 리포트",
    description: "파워/심박 트렌드 보기",
  },
  { icon: "settings", label: "환경 설정", description: "계정 · 앱 설정 변경" },
] as const;

function parseDurationToSeconds(duration: string): number {
  const parts = duration.split(":").map(Number);
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  return 0;
}

function getRideSeconds(r: { durationSeconds?: number; duration: string }): number {
  if (r.durationSeconds && r.durationSeconds > 0) return r.durationSeconds;
  return parseDurationToSeconds(r.duration);
}

function formatHoursMinutes(totalSeconds: number) {
  const hours = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  if (hours > 0) return `${hours}시간 ${mins}분`;
  return `${mins}분`;
}

export default function ProfileScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const history = useRideHistoryStore((state) => state.history);

  // 최근 30일 통계 계산
  const stats30d = useMemo(() => {
    const now = Date.now();
    const thirtyDaysAgo = now - 30 * 86400000;
    const recent = history.filter(
      (r) => (r.timestamp ?? 0) >= thirtyDaysAgo,
    );

    const totalDistance = recent.reduce((s, r) => s + r.distance, 0);
    const totalSeconds = recent.reduce(
      (s, r) => s + getRideSeconds(r),
      0,
    );
    // 거리 가중 평균 속도
    const avgSpeed =
      totalDistance > 0
        ? recent.reduce((s, r) => s + r.averageSpeed * r.distance, 0) /
          totalDistance
        : 0;
    const totalElevation = recent.reduce(
      (s, r) => s + (r.elevationGain ?? 0),
      0,
    );

    return {
      distance: `${totalDistance.toFixed(1)} km`,
      time: formatHoursMinutes(totalSeconds),
      avgSpeed: `${avgSpeed.toFixed(1)} km/h`,
      elevation: `${totalElevation.toLocaleString()} m`,
      rideCount: recent.length,
    };
  }, [history]);

  return (
    <View style={profileStyles.screen}>
      <View style={{ height: insets.top, backgroundColor: "#F5F6F8" }} />

      {/* 홈화면 동일 스타일 헤더 */}
      <View style={profileStyles.headerSection}>
        <Text style={[textStyles.h2, { color: "#11181C" }]}>마이페이지</Text>
        <View style={profileStyles.headerActions}>
          <Pressable
            style={homeStyles.headerIcon}
            accessibilityLabel="검색"
            accessibilityRole="button"
          >
            <Ionicons name="search-outline" size={20} color="#11181C" />
          </Pressable>
          <Pressable
            style={homeStyles.headerIcon}
            accessibilityLabel="알림"
            accessibilityRole="button"
          >
            <Ionicons name="notifications-outline" size={20} color="#11181C" />
          </Pressable>
          <Pressable
            style={[homeStyles.headerIcon, homeStyles.avatar]}
            accessibilityLabel="홈으로 돌아가기"
            accessibilityRole="button"
            onPress={() => router.back()}
          >
            <Ionicons name="chevron-back" size={20} color="#0B1F44" />
          </Pressable>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={profileStyles.content}
      >
        <View style={profileStyles.profileMain}>
          <View style={profileStyles.avatarWrapper}>
            <Ionicons name="person" size={38} color="#0B1F44" />
          </View>
          <Text
            style={{
              ...textStyles.h3,
              color: "#0B1F44",
              textAlign: "center",
              marginTop: 16,
            }}
          >
            김라이더
          </Text>
          <View style={profileStyles.tagRow}>
            <View style={profileStyles.tagPill}>
              <Text style={[textStyles.caption, { color: "#0B1F44" }]}>
                클링 멤버십 · PRO
              </Text>
            </View>
            <View style={profileStyles.tagPill}>
              <Text style={[textStyles.caption, { color: "#0B1F44" }]}>
                총 {stats30d.rideCount}회 주행
              </Text>
            </View>
          </View>
        </View>

        <View style={profileStyles.statsCard}>
          <Text style={[textStyles.bodySemibold, { color: "#4B5C7A" }]}>
            최근 30일
          </Text>
          <View style={profileStyles.statsRow}>
            <StatBlock
              label="거리"
              value={stats30d.distance}
              icon="map"
            />
            <StatBlock
              label="주행 시간"
              value={stats30d.time}
              icon="time"
            />
          </View>
          <View style={profileStyles.statsRow}>
            <StatBlock
              label="평균 속도"
              value={stats30d.avgSpeed}
              icon="speedometer"
            />
            <StatBlock
              label="획득 고도"
              value={stats30d.elevation}
              icon="trending-up"
            />
          </View>
        </View>

        <View style={profileStyles.sectionCard}>
          <View style={profileStyles.listRow}>
            <Text style={[textStyles.bodySemibold, { color: "#0B1F44" }]}>
              나의 목표
            </Text>
            <View style={profileStyles.pill}>
              <Text style={[textStyles.caption, { color: "#0B1F44" }]}>
                11월 챌린지 진행도 62%
              </Text>
            </View>
          </View>
          <View style={{ gap: 12 }}>
            <GoalRow
              icon="flag"
              title="주 3회 라이딩"
              description="이번 주 2/3회 달성"
            />
            <GoalRow
              icon="barbell"
              title="FTP +10W"
              description="누적 진행도 46%"
            />
            <GoalRow
              icon="leaf"
              title="복습 스트레칭"
              description="이번 주 1/3회 진행"
            />
          </View>
        </View>

        <View style={profileStyles.sectionCard}>
          <Text style={[textStyles.bodySemibold, { color: "#0B1F44" }]}>
            빠른 작업
          </Text>
          <View style={profileStyles.actionGrid}>
            {QUICK_ACTIONS.map((action) => (
              <View
                key={action.label}
                style={[
                  profileStyles.actionButton,
                  action.icon === "settings"
                    ? profileStyles.actionSecondary
                    : null,
                ]}
              >
                <Ionicons name={action.icon} size={20} color="white" />
                <Text style={[textStyles.bodySemibold, { color: "white" }]}>
                  {action.label}
                </Text>
                <Text
                  style={[
                    textStyles.caption,
                    { color: "rgba(255,255,255,0.75)" },
                  ]}
                >
                  {action.description}
                </Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

type StatBlockProps = {
  label: string;
  value: string;
  icon: keyof typeof Ionicons.glyphMap;
};

function StatBlock({ label, value, icon }: StatBlockProps) {
  return (
    <View style={profileStyles.statBlock}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
        <Ionicons name={icon} size={18} color="#0E52FF" />
        <Text style={[textStyles.caption, { color: "#4B5C7A" }]}>{label}</Text>
      </View>
      <Text
        style={[textStyles.bodySemibold, { color: "#0B1F44", marginTop: 8 }]}
      >
        {value}
      </Text>
    </View>
  );
}

type GoalRowProps = {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  description: string;
};

function GoalRow({ icon, title, description }: GoalRowProps) {
  return (
    <View style={profileStyles.listRow}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
        <Ionicons name={icon} size={18} color="#0E52FF" />
        <View>
          <Text style={[textStyles.bodySemibold, { color: "#0B1F44" }]}>
            {title}
          </Text>
          <Text
            style={[textStyles.caption, { color: "#4B5C7A", marginTop: 4 }]}
          >
            {description}
          </Text>
        </View>
      </View>
      <Ionicons name="chevron-forward" size={18} color="#9BA1A6" />
    </View>
  );
}
