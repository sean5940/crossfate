// @vitest-environment jsdom
// 쿠팡 링크 조각이다. 표시 문구가 링크보다 앞에 있는지, 링크가 광고로 표시되는지, 바깥 자원을 부르지 않는지 본다.
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import { SHOP_NOTICE, SHOP_SHELVES, type ShopShelfKey } from "@/content/shop/links";

import { ShopShelf } from "../ShopShelf";

vi.mock("server-only", () => ({}));

const shelves = Object.keys(SHOP_SHELVES) as ShopShelfKey[];
const shelfDoc = (shelf: ShopShelfKey): Document =>
  new DOMParser().parseFromString(renderToStaticMarkup(<ShopShelf shelf={shelf} uxKey={(name) => `ux.test.${name}`} />), "text/html");

describe("쿠팡 링크 조각", () => {
  it.each(shelves)("%s: 쿠팡이 정한 문구가 모든 링크보다 앞에 있다", (shelf) => {
    const doc = shelfDoc(shelf);
    const notice = doc.querySelector("[data-shop-notice]")!;
    expect(notice.textContent).toBe(SHOP_NOTICE);
    const links = [...doc.querySelectorAll("a")];
    expect(links.map((link) => link.getAttribute("href"))).toEqual(SHOP_SHELVES[shelf].items.map(({ url }) => url));
    for (const link of links) {
      expect(notice.compareDocumentPosition(link) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
      expect(link.getAttribute("rel")).toBe("sponsored nofollow noopener");
      expect(link.getAttribute("target")).toBe("_blank");
      expect(link.getAttribute("href")).toMatch(/^https:\/\/link\.coupang\.com\/a\/[A-Za-z0-9]+$/);
    }
  });

  it.each(shelves)("%s: 바깥 스크립트, 그림, 틀을 부르지 않고 종이에 나오지 않는다", (shelf) => {
    const doc = shelfDoc(shelf);
    expect(doc.querySelectorAll("script, img, iframe")).toHaveLength(0);
    expect(doc.querySelector("[data-print-hide] aside")).not.toBeNull();
  });
});
