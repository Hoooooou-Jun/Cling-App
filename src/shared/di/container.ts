import "reflect-metadata";
import { container } from "tsyringe";

// ── Entities (Repository 구현체) ────────────────────
// 순환 참조 방지를 위해 barrel(index.ts)이 아닌 직접 파일에서 import
import { FeedRepository } from "@entities/feed/api/FeedRepository";
import { ExpoLocationService } from "@entities/ride/api/ExpoLocationService";
import { RideRepository } from "@entities/ride/api/RideRepository";
import { UserRepository } from "@entities/user/api/UserRepository";

// ── Features (UseCase) ──────────────────────────────
import { GetMeUseCase } from "@features/auth/model/GetMeUseCase";
import { GetFeedByIdUseCase } from "@features/feed-detail/model/GetFeedByIdUseCase";
import { GetFeedsUseCase } from "@features/feed-list/model/GetFeedsUseCase";
import { UpdateProfileUseCase } from "@features/profile/model/UpdateProfileUseCase";
import { GetRideHistoryUseCase } from "@features/ride-history/model/GetRideHistoryUseCase";
import { StartRideUseCase } from "@features/ride-tracking/model/StartRideUseCase";
import { TrackRideUseCase } from "@features/ride-tracking/model/TrackRideUseCase";

// ── Repository 등록 ──────────────────────────────
container.register("UserRepository", { useClass: UserRepository });
container.register("RideRepository", { useClass: RideRepository });
container.register("FeedRepository", { useClass: FeedRepository });

// ── Infrastructure 구현체 바인딩 ─────────────────
container.registerSingleton("ILocationService", ExpoLocationService);

// ── UseCase 등록 ─────────────────────────────────
container.registerSingleton("TrackRideUseCase", TrackRideUseCase);
container.register(GetMeUseCase, { useClass: GetMeUseCase });
container.register(UpdateProfileUseCase, { useClass: UpdateProfileUseCase });
container.register(GetRideHistoryUseCase, { useClass: GetRideHistoryUseCase });
container.register(StartRideUseCase, { useClass: StartRideUseCase });
container.register(GetFeedsUseCase, { useClass: GetFeedsUseCase });
container.register(GetFeedByIdUseCase, { useClass: GetFeedByIdUseCase });

export { container };
