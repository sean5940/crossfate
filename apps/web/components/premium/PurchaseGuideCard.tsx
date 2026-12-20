/**
 * 결과·궁합 화면의 구매 안내 카드 (ADR-0029 6절). 서버 컴포넌트다.
 * 상품 이름 → 소개 → 받는 것 → 가격 → 결제 화면으로 가는 테두리 버튼 순서다.
 * 버튼은 결제 화면 주소로 가는 링크라 이 카드에서는 결제를 시작하지 않는다(폼·서버 액션을 두지 않는다).
 * 버튼 문구는 `i18n/epic-20261104-checkout.json` 에서 읽는다.
 */
import type { JSX } from "react";

import { epicUxKey } from "@/components/checkout/ux-key";
import { card } from "@/components/ui";
import type { AppLocale } from "@/i18n/config";
import checkoutDictionary from "@/i18n/epic-20261104-checkout.json";
import { isFreeOpen } from "@/server/paid-sale/free-open";
import type { PremiumProduct } from "@/server/purchases/purchase-store";

export type GuideScreen = "03" | "07";

export interface PurchaseGuideCardProps {
  screen: GuideScreen;
  product: PremiumProduct;
  href: string;
  name: string;
  intro: string;
  includes: readonly string[];
  priceLabel: string;
  buttonLabel: string;
}

export function PurchaseGuideCard({ screen, href, name, intro, includes, priceLabel, buttonLabel }: PurchaseGuideCardProps): JSX.Element | null {
  // 무료 열기 동안은 구매 안내를 그리지 않는다(ADR-0069 2.8).
  if (isFreeOpen()) return null;
  return (
    <section
      data-ux-key={epicUxKey(screen, "guide_card")}
      className={`${card} p-5`}
    >
      <h2 className="break-keep font-display text-xl text-[var(--color-gold-soft)]">{name}</h2>
      <p className="mt-2 text-sm leading-relaxed text-[var(--color-muted)]">{intro}</p>
      <ul className="mt-3 list-disc space-y-1 pl-5 text-sm leading-relaxed text-[var(--color-text)]">
        {includes.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <p data-ux-key={epicUxKey(screen, "guide_price")} className="mt-4 text-base font-bold text-[var(--color-text)]">
        {priceLabel}
      </p>
      <a
        href={href}
        data-ux-key={epicUxKey(screen, "guide_button")}
        className="mt-4 flex min-h-11 w-full items-center justify-center rounded-full border border-[var(--color-gold)] px-5 text-sm font-semibold text-[var(--color-gold-soft)] break-keep"
      >
        {buttonLabel}
      </a>
    </section>
  );
}

export interface GuideCardMessages {
  buttonLabel: string;
}

type CheckoutDictionaryLocale = (typeof checkoutDictionary)["ko"];

const CHECKOUT_DICTIONARY: Readonly<Record<string, CheckoutDictionaryLocale>> = checkoutDictionary;

/** 사전에 없는 로캘은 한국어 문구를 돌려준다. */
export function getGuideCardMessages(locale: AppLocale): GuideCardMessages {
  const messages = Object.hasOwn(CHECKOUT_DICTIONARY, locale) ? CHECKOUT_DICTIONARY[locale] : undefined;
  return (messages ?? checkoutDictionary.ko).guideCard;
}
