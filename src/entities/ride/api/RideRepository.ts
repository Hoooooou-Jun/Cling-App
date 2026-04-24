import { IRideRepository } from "@entities/ride/model/IRideRepository";
import { Ride } from "@entities/ride/model/Ride";
import { injectable } from "tsyringe";

@injectable()
export class RideRepository implements IRideRepository {
  async getHistory(): Promise<Ride[]> {
    // TODO: API 연동 - 현재는 mock 데이터 반환
    return [
      new Ride(
        "ride-001",
        "user-001",
        "한강 순환 라이딩",
        "2024-10-18T08:30:00",
        "2024-10-18T09:54:12",
        "01:24:12",
        32.5,
        23.1,
        38.2,
        520,
        "2024-10-18T08:30:00",
      ),
      new Ride(
        "ride-002",
        "user-001",
        "북악 스카이웨이",
        "2024-10-15T19:10:00",
        "2024-10-15T20:08:40",
        "00:58:40",
        14.8,
        15.2,
        28.5,
        310,
        "2024-10-15T19:10:00",
      ),
      new Ride(
        "ride-003",
        "user-001",
        "양수리 맛집 탐방",
        "2024-10-12T09:50:00",
        "2024-10-12T12:02:05",
        "02:12:05",
        48.3,
        22.6,
        35.1,
        890,
        "2024-10-12T09:50:00",
      ),
    ];
  }

  async getRideById(id: string): Promise<Ride> {
    const rides = await this.getHistory();
    const ride = rides.find((r) => r.id === id);
    if (!ride) throw new Error(`Ride not found: ${id}`);
    return ride;
  }

  async startRide(): Promise<Ride> {
    // TODO: API 연동
    return new Ride(
      `ride-${Date.now()}`,
      "user-001",
      "새 라이딩",
      new Date().toISOString(),
      null,
      "00:00:00",
      0,
      0,
      null,
      null,
      new Date().toISOString(),
    );
  }

  async endRide(id: string): Promise<Ride> {
    // TODO: API 연동
    return this.getRideById(id);
  }
}
