// 결과·궁합 페이지의 유료 상품 안내 자리다. 시그니처는 ADR-0012 6절 그대로.
// 판매 제안이면 제목, 가격 줄, 구매 링크 순서로 그리고 판매 불가면 제목과 안내 글만 그린다.
import type { JSX, ReactNode } from "react";

import { KR_BODY, KR_BRAND, KR_SECONDARY_BUTTON } from "@/components/newyear/kr-ui";
import { patchClass } from "@/components/ui/Patch";
import type { AppLocale } from "@/i18n/config";
import { formatPriceLine, isLocaleClosedOffer, type SaleOffer } from "@/server/global-launch/sale-offer";

import { SaleUnavailableNotice } from "./SaleUnavailableNotice";
import type { SaleMessages } from "./sale-messages";
import { offerScreenOf, uxKeyGL } from "./ux-key";

export interface OfferAreaProps {
  offer: SaleOffer;
  locale: AppLocale;
  messages: SaleMessages;
  checkoutHref: string;
  legacyKoPrice?: ReactNode;
}

export function OfferArea({ offer, locale, messages, checkoutHref, legacyKoPrice }: OfferAreaProps): JSX.Element | null {
  // 판매 스위치가 꺼진 영어 화면은 안내 자리 자체를 내지 않는다. 결제 불가 안내도 두지 않는다(UXDR-0018).
  if (isLocaleClosedOffer(offer)) return null;
  const screen = offerScreenOf(offer.product);
  const title = (
    <h2 className={`${KR_BRAND} break-keep`}data-ux-key={uxKeyGL(screen, "offer_title")}>
      {messages.productName[offer.product]}
    </h2>
  );

  if (offer.kind === "unavailable") {
    return (
      <section data-ui="patch" className={patchClass("kr-saemosi")} data-ux-key={uxKeyGL(screen, "offer_area")}>
        {title}
        <SaleUnavailableNotice screen={screen} message={messages.unavailableNotice} />
      </section>
    );
  }

  const price = formatPriceLine(offer, locale) ?? legacyKoPrice;
  const buyText = offer.product === "match-deep" ? messages.matchBuyButton : messages.buyButton;
  return (
    <section data-ui="patch" className={patchClass("kr-saemosi")} data-ux-key={uxKeyGL(screen, "offer_area")}>
      {title}
      {price ? (
        <p className={`${KR_BODY} mt-2 break-keep`}data-ux-key={uxKeyGL(screen, "offer_price")}>
          {price}
        </p>
      ) : null}
      <a
        href={checkoutHref}
        data-ui="button-secondary"
        className={`${KR_SECONDARY_BUTTON} mt-4`}
        data-ux-key={uxKeyGL(screen, "buy_button")}
      >
        {buyText}
      </a>
    </section>
  );
}
