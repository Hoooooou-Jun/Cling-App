import { Ionicons } from "@expo/vector-icons";
import * as Location from "expo-location";
import { useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  Alert,
  Linking,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";

import { textStyles } from "@shared/constants/font";

type PermissionStatus = "undetermined" | "granted" | "denied";

interface PermissionItem {
  key: string;
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  description: string;
  status: PermissionStatus;
}

export default function PermissionsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [foreground, setForeground] = useState<PermissionStatus>("undetermined");
  const [background, setBackground] = useState<PermissionStatus>("undetermined");

  // 권한 상태 체크
  const checkPermissions = useCallback(async () => {
    const fg = await Location.getForegroundPermissionsAsync();
    setForeground(fg.granted ? "granted" : fg.canAskAgain ? "undetermined" : "denied");

    const bg = await Location.getBackgroundPermissionsAsync();
    setBackground(bg.granted ? "granted" : bg.canAskAgain ? "undetermined" : "denied");
  }, []);

  useEffect(() => {
    checkPermissions();
  }, [checkPermissions]);

  // 전경 위치 권한 요청
  const requestForeground = async () => {
    const result = await Location.requestForegroundPermissionsAsync();
    if (result.granted) {
      setForeground("granted");
    } else if (!result.canAskAgain) {
      setForeground("denied");
      openSettings("위치 권한이 거부되었습니다. 설정에서 직접 허용해주세요.");
    }
  };

  // 백그라운드 위치 권한 요청
  const requestBackground = async () => {
    if (foreground !== "granted") {
      Alert.alert("알림", "먼저 위치 권한을 허용해주세요.");
      return;
    }
    const result = await Location.requestBackgroundPermissionsAsync();
    if (result.granted) {
      setBackground("granted");
    } else if (!result.canAskAgain) {
      setBackground("denied");
      openSettings(
        Platform.OS === "ios"
          ? '"항상 허용"으로 변경해주세요. 설정 > 위치 서비스에서 변경할 수 있습니다.'
          : "백그라운드 위치 권한이 거부되었습니다. 설정에서 직접 허용해주세요.",
      );
    }
  };

  const openSettings = (message: string) => {
    Alert.alert("권한 설정 필요", message, [
      { text: "취소", style: "cancel" },
      { text: "설정 열기", onPress: () => Linking.openSettings() },
    ]);
  };

  const allGranted = foreground === "granted" && background === "granted";

  const handleContinue = () => {
    if (allGranted) {
      router.replace("/ride");
    }
  };

  const permissions: PermissionItem[] = [
    {
      key: "foreground",
      icon: "location-outline",
      title: "위치 접근 권한",
      description: "주행 중 현재 위치를 추적하기 위해 필요합니다.",
      status: foreground,
    },
    {
      key: "background",
      icon: "navigate-outline",
      title: "백그라운드 위치 권한",
      description:
        "앱이 백그라운드에 있을 때도 주행 기록을 계속하기 위해 필요합니다.",
      status: background,
    },
  ];

  const handleRequest = (key: string) => {
    if (key === "foreground") requestForeground();
    if (key === "background") requestBackground();
  };

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.container}>
        {/* 헤더 */}
        <View style={styles.header}>
          <Pressable
            style={styles.backButton}
            onPress={() => router.back()}
            accessibilityRole="button"
            accessibilityLabel="뒤로가기"
          >
            <Ionicons name="chevron-back" size={22} color="#0B1F44" />
          </Pressable>
        </View>

        <View style={styles.titleSection}>
          <View style={styles.iconCircle}>
            <Ionicons name="shield-checkmark" size={36} color="#0E52FF" />
          </View>
          <Text style={[textStyles.h2, { color: "#0B1F44", marginTop: 20 }]}>
            권한이 필요해요
          </Text>
          <Text
            style={[
              textStyles.body,
              { color: "#4B5C7A", marginTop: 8, textAlign: "center" },
            ]}
          >
            안전한 주행 기록을 위해{"\n"}아래 권한들을 허용해주세요.
          </Text>
        </View>

        {/* 권한 카드 리스트 */}
        <View style={styles.permissionList}>
          {permissions.map((perm) => (
            <Pressable
              key={perm.key}
              style={[
                styles.permissionCard,
                perm.status === "granted" && styles.permissionCardGranted,
              ]}
              onPress={() =>
                perm.status !== "granted" && handleRequest(perm.key)
              }
              disabled={perm.status === "granted"}
            >
              <View style={styles.permissionIconWrapper}>
                <View
                  style={[
                    styles.permissionIcon,
                    perm.status === "granted" && styles.permissionIconGranted,
                  ]}
                >
                  <Ionicons
                    name={
                      perm.status === "granted"
                        ? "checkmark-circle"
                        : perm.icon
                    }
                    size={22}
                    color={perm.status === "granted" ? "#34C759" : "#0E52FF"}
                  />
                </View>
              </View>
              <View style={styles.permissionContent}>
                <Text
                  style={[
                    textStyles.bodySemibold,
                    {
                      color:
                        perm.status === "granted" ? "#34C759" : "#0B1F44",
                    },
                  ]}
                >
                  {perm.title}
                  {perm.status === "granted" && " ✓"}
                </Text>
                <Text
                  style={[
                    textStyles.caption,
                    { color: "#4B5C7A", marginTop: 4 },
                  ]}
                >
                  {perm.description}
                </Text>
              </View>
              {perm.status !== "granted" && (
                <View style={styles.requestBadge}>
                  <Text style={styles.requestBadgeText}>
                    {perm.status === "denied" ? "설정" : "허용"}
                  </Text>
                </View>
              )}
            </Pressable>
          ))}
        </View>

        {/* 하단 버튼 */}
        <View
          style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 24) }]}
        >
          <Pressable
            style={[
              styles.continueButton,
              !allGranted && styles.continueButtonDisabled,
            ]}
            onPress={handleContinue}
            disabled={!allGranted}
          >
            <Text
              style={[
                textStyles.button,
                {
                  color: allGranted ? "white" : "rgba(255,255,255,0.5)",
                  textAlign: "center",
                },
              ]}
            >
              {allGranted ? "주행 시작하기 🚴" : "모든 권한을 허용해주세요"}
            </Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#F5F6F8",
  },
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 8,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "white",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  titleSection: {
    alignItems: "center",
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 32,
  },
  iconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: "rgba(14, 82, 255, 0.1)",
    justifyContent: "center",
    alignItems: "center",
  },
  permissionList: {
    paddingHorizontal: 24,
    gap: 14,
  },
  permissionCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "white",
    borderRadius: 16,
    padding: 18,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
    borderWidth: 1.5,
    borderColor: "transparent",
  },
  permissionCardGranted: {
    borderColor: "rgba(52, 199, 89, 0.3)",
    backgroundColor: "rgba(52, 199, 89, 0.04)",
  },
  permissionIconWrapper: {
    marginRight: 14,
  },
  permissionIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: "rgba(14, 82, 255, 0.08)",
    justifyContent: "center",
    alignItems: "center",
  },
  permissionIconGranted: {
    backgroundColor: "rgba(52, 199, 89, 0.1)",
  },
  permissionContent: {
    flex: 1,
  },
  requestBadge: {
    backgroundColor: "#0E52FF",
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 8,
    marginLeft: 8,
  },
  requestBadgeText: {
    ...textStyles.caption,
    color: "white",
    fontWeight: "600",
  },
  footer: {
    marginTop: "auto",
    paddingHorizontal: 24,
    paddingTop: 16,
  },
  continueButton: {
    backgroundColor: "#0E52FF",
    borderRadius: 14,
    paddingVertical: 16,
    shadowColor: "#0E52FF",
    shadowOpacity: 0.3,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  continueButtonDisabled: {
    backgroundColor: "#9BA1A6",
    shadowOpacity: 0,
  },
});
