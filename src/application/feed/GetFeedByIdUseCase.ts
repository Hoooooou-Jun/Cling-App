import { IFeedRepository } from '@domain/feed/IFeedRepository';
import { Feed } from '@domain/feed/Feed';
import { inject, injectable } from 'tsyringe';

@injectable()
export class GetFeedByIdUseCase {
  constructor(
    @inject('FeedRepository') private feedRepository: IFeedRepository
  ) {}

  async execute(id: string): Promise<Feed> {
    return this.feedRepository.getFeedById(id);
  }
}
