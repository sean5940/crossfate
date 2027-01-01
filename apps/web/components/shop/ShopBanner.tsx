/** 쿠팡 파트너스 배너를 담은 조각이다. 배너는 화면에 가까워질 때 받는다. 종이에는 나오지 않는다. */
import type { JSX } from "react";

import { KR_BRAND, KR_LABEL, KrPiece } from "@/components/newyear/kr-ui";
import { SHOP_BANNER_SIZE, SHOP_BANNERS, SHOP_NOTICE, type ShopBannerKey, shopBannerUrl, showsShopBanner } from "@/content/shop/banners";

interface ShopBannerProps {
  banner: ShopBannerKey;
  now: Date;
  uxKey: string;
}

export function ShopBanner({ banner, now, uxKey }: ShopBannerProps): JSX.Element | null {
  if (!showsShopBanner(now)) return null;
  const { title } = SHOP_BANNERS[banner];
  return (
    <div data-print-hide="" data-ux-key={uxKey} className="print:hidden">
      <KrPiece as="aside" labelledBy="shop-title">
        <div className="grid gap-4 min-[840px]:flex min-[840px]:items-center min-[840px]:justify-between">
          <div className="min-w-0">
            <h2 id="shop-title" className={KR_BRAND}>
              {title}
            </h2>
            <p data-shop-notice="" className={`${KR_LABEL} mt-1`}>
              {SHOP_NOTICE}
            </p>
          </div>
          {/* 폭 360 에서는 조각의 안쪽 여백까지 써야 배너가 잘리지 않는다. */}
          <div className="-mx-5 flex shrink-0 justify-center overflow-hidden min-[840px]:mx-0">
            <iframe
              title={`쿠팡 광고: ${title}`}
              src={shopBannerUrl(banner)}
              width={SHOP_BANNER_SIZE.width}
              height={SHOP_BANNER_SIZE.height}
              loading="lazy"
              scrolling="no"
              referrerPolicy="unsafe-url"
              className="shrink-0 border-0"
            />
          </div>
        </div>
      </KrPiece>
    </div>
  );
}
