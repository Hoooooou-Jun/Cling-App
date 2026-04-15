import { GetFeedByIdUseCase } from '@application/feed/GetFeedByIdUseCase';
import { GetFeedsUseCase } from '@application/feed/GetFeedsUseCase';
import { GetRideHistoryUseCase } from '@application/ride/GetRideHistoryUseCase';
import { StartRideUseCase } from '@application/ride/StartRideUseCase';
import { GetMeUseCase } from '@application/user/GetMeUseCase';
import { UpdateProfileUseCase } from '@application/user/UpdateProfileUseCase';
import { FeedRepository } from '@infrastructure/feed/FeedRepository';
import { RideRepository } from '@infrastructure/ride/RideRepository';
import { UserRepository } from '@infrastructure/user/UserRepository';
import 'reflect-metadata';
import { container } from 'tsyringe';

// ── Repository 등록 ──────────────────────────────
container.register('UserRepository', { useClass: UserRepository });
container.register('RideRepository', { useClass: RideRepository });
container.register('FeedRepository', { useClass: FeedRepository });

// ── UseCase 등록 ─────────────────────────────────
container.register(GetMeUseCase, { useClass: GetMeUseCase });
container.register(UpdateProfileUseCase, { useClass: UpdateProfileUseCase });
container.register(GetRideHistoryUseCase, { useClass: GetRideHistoryUseCase });
container.register(StartRideUseCase, { useClass: StartRideUseCase });
container.register(GetFeedsUseCase, { useClass: GetFeedsUseCase });
container.register(GetFeedByIdUseCase, { useClass: GetFeedByIdUseCase });

export { container };
