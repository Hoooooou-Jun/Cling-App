import type { ImageSourcePropType } from "react-native";

export class FeedComment {
  constructor(
    public readonly id: string,
    public readonly author: string,
    public readonly handle: string,
    public readonly avatar: ImageSourcePropType,
    public readonly message: string,
    public readonly timeAgo: string,
    public readonly likes: number,
  ) {}
}

export type FeedScope = "all" | "neighborhood" | "friends";

export class Feed {
  constructor(
    public readonly id: string,
    public readonly author: string,
    public readonly handle: string,
    public readonly avatar: ImageSourcePropType,
    public readonly scope: FeedScope[],
    public readonly location: string,
    public readonly timeAgo: string,
    public readonly message: string,
    public readonly rideLabel: string,
    public readonly likes: number,
    public readonly comments: FeedComment[],
  ) {}
}
