import { IFeedRepository } from '@domain/feed/IFeedRepository';
import { Feed, FeedScope } from '@domain/feed/Feed';
import { inject, injectable } from 'tsyringe';

@injectable()
export class GetFeedsUseCase {
  constructor(
    @inject('FeedRepository') private feedRepository: IFeedRepository
  ) {}

  async execute(scope: FeedScope, location: string): Promise<Feed[]> {
    return this.feedRepository.getFeeds(scope, location);
  }
}
