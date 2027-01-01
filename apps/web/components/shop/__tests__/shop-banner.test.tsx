// @vitest-environment jsdom
// 쿠팡 배너 조각이다. 처리방침이 적용되기 전에는 부르지 않는지, 표시 문구가 배너보다 앞에 있는지 본다.
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import { SHOP_BANNERS, SHOP_NOTICE, type ShopBannerKey, shopBannerUrl } from "@/content/shop/banners";
import { legalDocAt, findLegal } from "@/lib/legal";

import { ShopBanner } from "../ShopBanner";

vi.mock("server-only", () => ({}));

const BEFORE = new Date("2027-01-07T23:59:59+09:00");
const AFTER = new Date("2027-01-08T00:00:00+09:00");
const banners = Object.keys(SHOP_BANNERS) as ShopBannerKey[];
const markup = (banner: ShopBannerKey, now: Date): string => renderToStaticMarkup(<ShopBanner banner={banner} now={now} uxKey="ux.test.shop" />);

describe("쿠팡 배너 조각", () => {
  it.each(banners)("%s: 처리방침이 적용되기 전에는 아무것도 그리지 않는다", (banner) => {
    expect(markup(banner, BEFORE)).toBe("");
  });

  it("배너를 켜는 때의 처리방침에는 쿠팡이 받는 정보가 적혀 있다", () => {
    const text = (now: Date): string => JSON.stringify(legalDocAt(findLegal("ko", "privacy")!, now, "ko").doc.sections);
    expect(text(AFTER)).toContain("쿠팡이 IP 주소와 브라우저, 기기 종류를 받고 쿠키를 둘 수 있습니다.");
    expect(text(AFTER)).not.toContain("하나하나 구별하지 않습니다. 광고용 쿠키와 광고 추적 도구는 쓰지 않습니다.");
  });

  it.each(banners)("%s: 쿠팡이 정한 문구가 배너보다 앞에 있고 배너는 늦게 받는다", (banner) => {
    const doc = new DOMParser().parseFromString(markup(banner, AFTER), "text/html");
    const notice = doc.querySelector("[data-shop-notice]")!;
    const frames = [...doc.querySelectorAll("iframe")];
    expect(notice.textContent).toBe(SHOP_NOTICE);
    expect(frames.map((frame) => frame.getAttribute("src"))).toEqual([shopBannerUrl(banner)]);
    expect(notice.compareDocumentPosition(frames[0]!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(frames[0]!.getAttribute("loading")).toBe("lazy");
    expect(frames[0]!.getAttribute("title")).toContain("광고");
    expect(doc.querySelectorAll("script")).toHaveLength(0);
    expect(doc.querySelector("[data-print-hide] aside")).not.toBeNull();
  });
});
