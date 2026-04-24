import { Feed, FeedScope, IFeedRepository } from "@entities/feed";
import { inject, injectable } from "tsyringe";

@injectable()
export class GetFeedsUseCase {
  constructor(
    @inject("FeedRepository") private feedRepository: IFeedRepository,
  ) {}

  async execute(scope: FeedScope, location: string): Promise<Feed[]> {
    return this.feedRepository.getFeeds(scope, location);
  }
}
