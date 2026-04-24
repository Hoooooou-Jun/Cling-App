import { Feed, FeedScope } from "./Feed";

export interface IFeedRepository {
  getFeeds(scope: FeedScope, location: string): Promise<Feed[]>;
  getFeedById(id: string): Promise<Feed>;
}
