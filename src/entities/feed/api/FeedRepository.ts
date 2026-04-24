import { Feed, FeedComment, FeedScope } from "@entities/feed/model/Feed";
import { IFeedRepository } from "@entities/feed/model/IFeedRepository";
import { injectable } from "tsyringe";

const baseAvatar = require("../../../shared/assets/images/react-logo.png");
const friendAvatar = require("../../../shared/assets/images/icon.png");
const commenter1 = require("../../../shared/assets/images/partial-react-logo.png");
const commenter2 = require("../../../shared/assets/images/react-logo.png");
const commenter3 = require("../../../shared/assets/images/splash-icon.png");

const MOCK_FEEDS: Feed[] = [
  new Feed(
    "feed-1",
    "나는염북동",
    "@cling_rider",
    baseAvatar,
    ["all", "neighborhood", "friends"],
    "부평구 갈산1동",
    "오늘 오후 3:23",
    "요즘 날씨가 많이 덥네요. 자전거 탈때 물 조심하세요~🔥",
    "주행 기록",
    14,
    [
      new FeedComment(
        "comment-1",
        "자전거스타",
        "@bike_star",
        commenter1,
        "오늘 진짜 엄청 덥긴 하네요ㅠ 물 많이 드시고 쉬면서 라이딩하세요~!",
        "1시간 전",
        1,
      ),
      new FeedComment(
        "comment-2",
        "당근오이호박",
        "@veggie_rider",
        commenter2,
        "당근이 좋아요 오이가 좋아요?",
        "10분 전",
        0,
      ),
      new FeedComment(
        "comment-3",
        "오이Hater",
        "@no_cucumber",
        commenter3,
        "전 오이 냄새가 싫어서 당근이 그나마 나은 거 같아요",
        "방금",
        7,
      ),
    ],
  ),
  new Feed(
    "feed-2",
    "클링라이더",
    "@cling",
    friendAvatar,
    ["all", "friends"],
    "인천광역시 부평구 갈산2동",
    "어제 오후 6:12",
    "퇴근하고 야간 라이딩 다녀왔어요. 야경이 너무 예뻐요 ✨",
    "주행 기록",
    8,
    [
      new FeedComment(
        "comment-4",
        "자전거동호회",
        "@club",
        commenter1,
        "사진도 공유해주세요! 궁금하네요.",
        "2시간 전",
        2,
      ),
    ],
  ),
];

@injectable()
export class FeedRepository implements IFeedRepository {
  async getFeeds(scope: FeedScope, location: string): Promise<Feed[]> {
    return MOCK_FEEDS.filter((item) => item.scope.includes(scope)).filter(
      (item) => (scope === "neighborhood" ? item.location === location : true),
    );
  }

  async getFeedById(id: string): Promise<Feed> {
    const feed = MOCK_FEEDS.find((f) => f.id === id);
    if (!feed) throw new Error(`Feed not found: ${id}`);
    return feed;
  }
}
