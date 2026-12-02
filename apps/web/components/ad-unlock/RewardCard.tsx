/**
 * 결과 화면 유료 안내 자리의 광고 열기 카드다 (ADR-0037 6절, UX-01). 서버 컴포넌트다.
 *
 * 광고 열기 제안이면 버튼 묶음(`RewardUnlockPanel`)을 두고 이미 광고로 열었으면 만료 안내와 「상세 풀이 보기」 를 둔다.
 * 연 뒤에는 보상 고지·광고 버튼을 그리지 않는다.
 */

import type { JSX } from "react";

import { card } from "@/components/ui";
import type { AppLocale } from "@/i18n/config";
import { DEFAULT_AD_PRIVACY_CONTEXT } from "@/lib/ad-unlock/privacy";
import { networkCodeFromUnitPath } from "@/server/ad-unlock/mode";
import type { MonetizationSlot } from "@/server/ad-unlock/slot";
import type { PremiumProduct } from "@/server/purchases/purchase-store";

import { unlockedNoteText, type AdUnlockMessages } from "./messages";
import { RewardUnlockPanel } from "./RewardUnlockPanel";
import { uxKeyAd } from "./ux-key";

export interface RewardCardProps {
  slot: Exclude<MonetizationSlot, { kind: "unchanged" }>;
  product: PremiumProduct;
  subjectId: string;
  locale: AppLocale;
  productName: string;
  intro: string;
  includes: readonly string[];
  messages: AdUnlockMessages;
  detailHref: string;
}

const VIEW_DETAIL_CLASS =
  "flex min-h-11 w-full items-center justify-center rounded-full border border-[var(--color-line)] px-5 text-sm font-semibold text-[var(--color-text)] break-keep";

export function RewardCard({ slot, product, subjectId, locale, productName, intro, includes, messages, detailHref }: RewardCardProps): JSX.Element | null {
  return (
    <section data-ux-key={uxKeyAd("01", "reward_card")} className={`${card} p-5`}>
      <h2 className="font-display text-xl break-keep text-[var(--color-gold-soft)]">{productName}</h2>
      <p className="mt-2 text-sm leading-relaxed text-[var(--color-muted)]">{intro}</p>
      <ul className="mt-3 list-disc space-y-1 pl-5 text-sm leading-relaxed text-[var(--color-text)]">
        {includes.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <div className="mt-5">
        {slot.kind === "ad_offer" ? (
          <RewardUnlockPanel
            screen="01"
            product={product}
            subjectId={subjectId}
            locale={locale}
            unitPath={slot.unitPath}
            messages={messages}
            detailHref={detailHref}
            adPrivacy={DEFAULT_AD_PRIVACY_CONTEXT}
            networkCode={networkCodeFromUnitPath(slot.unitPath)}
          />
        ) : (
          <div className="flex flex-col gap-4">
            <p data-ux-key={uxKeyAd("01", "unlocked_note")} className="text-sm leading-relaxed text-[var(--color-muted)] break-keep">
              {unlockedNoteText(messages, slot.expiresAt, locale)}
            </p>
            <a data-ux-key={uxKeyAd("01", "view_detail")} href={detailHref} className={VIEW_DETAIL_CLASS}>
              {messages.viewDetail}
            </a>
          </div>
        )}
      </div>
    </section>
  );
}
