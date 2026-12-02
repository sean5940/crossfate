/**
 * 광고 모드 상세 풀이 열기 화면의 default 상태다 (ADR-0037 6절, UX-02). 서버 컴포넌트다.
 *
 * 상품 이름 → 소개 → 미리보기 카드 → 광고 열기 묶음 순서다. 가격·동의 칸·결제 버튼 같은 결제 요소는 두지 않는다.
 * 광고 열기 묶음에는 테두리·바탕을 두지 않는다. 시청이 확인되면 `router.refresh()` 로 같은 주소를 다시 불러 열린 상세를 보인다.
 */

import type { JSX } from "react";

import { epicUxKey } from "@/components/checkout/ux-key";
import { premiumCheckoutPath } from "@/components/premium/checkout-path";
import { card } from "@/components/ui";
import type { AppLocale } from "@/i18n/config";
import { DEFAULT_AD_PRIVACY_CONTEXT } from "@/lib/ad-unlock/privacy";
import { networkCodeFromUnitPath } from "@/server/ad-unlock/mode";
import type { PremiumProduct } from "@/server/purchases/purchase-store";

import type { AdUnlockMessages } from "./messages";
import { RewardUnlockPanel } from "./RewardUnlockPanel";
import { uxKeyAd } from "./ux-key";

export interface RewardUnlockScreenProps {
  product: PremiumProduct;
  subjectId: string;
  locale: AppLocale;
  unitPath: string;
  productName: string;
  intro: string | null;
  preview: { title: string; desc: string; excerpt: JSX.Element } | null;
  messages: AdUnlockMessages;
}

export function RewardUnlockScreen({ product, subjectId, locale, unitPath, productName, intro, preview, messages }: RewardUnlockScreenProps): JSX.Element | null {
  return (
    <section>
      <h1 className="font-display text-3xl break-keep text-[var(--color-gold-soft)]">{productName}</h1>
      {intro !== null && <p className="mt-3 text-base leading-relaxed text-[var(--color-text)]">{intro}</p>}

      {preview !== null && (
        <div data-ux-key={epicUxKey("04", "preview_card")} className={`${card} mt-6 p-5`}>
          <h2 className="font-display text-xl break-keep text-[var(--color-text)]">{preview.title}</h2>
          <p className="mt-1 text-sm leading-relaxed text-[var(--color-muted)]">{preview.desc}</p>
          <div className="mt-4">{preview.excerpt}</div>
        </div>
      )}

      <div data-ux-key={uxKeyAd("02", "reward_block")} className="mt-6">
        <RewardUnlockPanel
          screen="02"
          product={product}
          subjectId={subjectId}
          locale={locale}
          unitPath={unitPath}
          messages={messages}
          detailHref={premiumCheckoutPath(product, locale, subjectId)}
          adPrivacy={DEFAULT_AD_PRIVACY_CONTEXT}
          networkCode={networkCodeFromUnitPath(unitPath)}
        />
      </div>
    </section>
  );
}
