/** 쿠팡 파트너스 링크를 모은 조각이다. 서버가 그리고 바깥 스크립트나 그림을 부르지 않는다. 종이에는 나오지 않는다. */
import type { JSX } from "react";

import { KR_BODY, KR_BRAND, KR_LABEL, KrIcon, KrPiece } from "@/components/newyear/kr-ui";
import { SHOP_NOTICE, SHOP_SEE, SHOP_SHELVES, type ShopShelfKey } from "@/content/shop/links";

interface ShopShelfProps {
  shelf: ShopShelfKey;
  /** 화면 요소의 이름을 만든다. 쪽마다 앞말이 다르다. */
  uxKey: (name: string) => string;
}

export function ShopShelf({ shelf, uxKey }: ShopShelfProps): JSX.Element {
  const { title, items } = SHOP_SHELVES[shelf];
  return (
    <div data-print-hide="" data-ux-key={uxKey("shop")} className="print:hidden">
      <KrPiece as="aside" labelledBy="shop-title">
        <h2 id="shop-title" className={KR_BRAND}>
          {title}
        </h2>
        <p data-shop-notice="" className={`${KR_LABEL} mt-1`}>
          {SHOP_NOTICE}
        </p>
        <ul className="mt-3">
          {items.map(({ id, name, url }) => (
            <li key={id} className="border-t border-(--kr-seam-line)">
              <a
                href={url}
                target="_blank"
                rel="sponsored nofollow noopener"
                data-ux-key={uxKey(`shop_${id}`)}
                className={`${KR_BODY} flex min-h-12 items-center justify-between gap-3 py-2`}
              >
                <span className="min-w-0">{name}</span>
                <span className={`${KR_LABEL} inline-flex shrink-0 items-center gap-1 text-(--kr-text-muted)`}>
                  {SHOP_SEE}
                  <KrIcon name="next" size={20} />
                </span>
              </a>
            </li>
          ))}
        </ul>
      </KrPiece>
    </div>
  );
}
