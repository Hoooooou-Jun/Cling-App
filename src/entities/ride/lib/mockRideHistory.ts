export type RideHistoryEntry = {
  id: string;
  routeName: string;
  dateLabel: string;
  duration: string;
  distance: number;
  averageSpeed: number;
  maxSpeed: number;       // km/h
  elevationGain: number;  // meters
  durationSeconds: number; // raw seconds for calculations
  timestamp: number;       // Date.now() for date-based filtering
  routeCoordinates: [number, number][]; // [lng, lat] pairs for map
};

export const mockRideHistory: RideHistoryEntry[] = [
  {
    id: "ride-001",
    routeName: "한강 순환 라이딩",
    dateLabel: "10월 18일 · 토요일 오전 8:30",
    duration: "01:24:12",
    distance: 32.5,
    averageSpeed: 23.1,
    maxSpeed: 38.2,
    elevationGain: 420,
    durationSeconds: 5052,
    timestamp: Date.now() - 5 * 86400000,
    routeCoordinates: [],
  },
  {
    id: "ride-002",
    routeName: "북악 스카이웨이",
    dateLabel: "10월 15일 · 화요일 저녁 7:10",
    duration: "00:58:40",
    distance: 14.8,
    averageSpeed: 15.2,
    maxSpeed: 28.5,
    elevationGain: 680,
    durationSeconds: 3520,
    timestamp: Date.now() - 8 * 86400000,
    routeCoordinates: [],
  },
  {
    id: "ride-003",
    routeName: "양수리 맛집 탐방",
    dateLabel: "10월 12일 · 토요일 오전 9:50",
    duration: "02:12:05",
    distance: 48.3,
    averageSpeed: 22.6,
    maxSpeed: 44.1,
    elevationGain: 560,
    durationSeconds: 7925,
    timestamp: Date.now() - 11 * 86400000,
    routeCoordinates: [],
  },
];
