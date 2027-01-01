/**
 * 쿠팡 파트너스 배너다. 한국어 화면에만 둔다.
 * `SHOP_NOTICE` 는 쿠팡이 정한 말이라 말투를 고치지 않는다. 배너보다 앞에 보인다.
 */
import { PRIVACY_2027_EFFECTIVE_DATE } from "@/lib/legal";

export const SHOP_NOTICE = "이 포스팅은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.";

/** 배너의 크기다. 쿠팡에서 배너를 만들 때 정한 값과 같아야 한다. */
export const SHOP_BANNER_SIZE = { width: 318, height: 160 } as const;

export const SHOP_BANNERS = {
  seollal: { title: "설에 쓸 물건", id: 1075096 },
  jesa: { title: "제사에 쓸 물건", id: 1075097 },
} as const;

export type ShopBannerKey = keyof typeof SHOP_BANNERS;

/** 쿠팡이 준 주소다. 인자의 이름과 차례를 바꾸지 않는다. */
export const shopBannerUrl = (banner: ShopBannerKey): string =>
  `https://ads-partners.coupang.com/widgets.html?id=${SHOP_BANNERS[banner].id}&template=carousel&trackingCode=AF7107288&subId=&width=${SHOP_BANNER_SIZE.width}&height=${SHOP_BANNER_SIZE.height}&tsource=`;

/** 배너 서버가 쿠키를 남긴다. 그것을 적은 처리방침이 적용되는 날부터만 배너를 부른다. */
export const showsShopBanner = (now: Date): boolean => now.getTime() >= Date.parse(`${PRIVACY_2027_EFFECTIVE_DATE}T00:00:00+09:00`);
