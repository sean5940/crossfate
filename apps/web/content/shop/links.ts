/**
 * 쿠팡 파트너스 링크다. 한국어 화면에만 둔다.
 * `SHOP_NOTICE` 는 쿠팡이 정한 말이라 말투를 고치지 않는다. 링크보다 앞에 보인다.
 */
export const SHOP_NOTICE = "이 포스팅은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.";

export const SHOP_SEE = "쿠팡에서 보기";

export interface ShopItem {
  id: string;
  name: string;
  url: string;
}

interface ShopShelf {
  title: string;
  items: readonly ShopItem[];
}

export const SHOP_SHELVES = {
  seollal: {
    title: "설에 쓸 물건",
    items: [
      { id: "gift", name: "설 선물 세트", url: "https://link.coupang.com/a/jWJYuP7NzE" },
      { id: "envelope", name: "세뱃돈 봉투", url: "https://link.coupang.com/a/jWJYTSrYtg" },
    ],
  },
  jesa: {
    title: "제사에 쓸 물건",
    items: [
      { id: "jegi", name: "제기 세트", url: "https://link.coupang.com/a/jWJWwxE8SO" },
      { id: "table", name: "교자상", url: "https://link.coupang.com/a/jWJZiNwGVE" },
    ],
  },
} as const satisfies Record<string, ShopShelf>;

export type ShopShelfKey = keyof typeof SHOP_SHELVES;
