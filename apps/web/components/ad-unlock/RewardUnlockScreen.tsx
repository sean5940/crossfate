/**
 * 광고 모드 상세 풀이 열기 화면의 default 상태다 (ADR-0037 6절, UX-02). 서버 컴포넌트다.
 *
 * 상품 이름 → 소개 → 미리보기 카드 → 광고 열기 묶음 순서다. 가격·동의 칸·결제 버튼 같은 결제 요소는 두지 않는다.
 * 광고 열기 묶음도 조각 하나이고 그 안에 상자를 더 그리지 않는다. 시청이 확인되면 `router.refresh()` 로 같은 주소를 다시 불러 열린 상세를 보인다.
 */

import type { JSX } from "react";

import { epicUxKey } from "@/components/checkout/ux-key";
import { KR_BODY, KR_BRAND, KR_HEADLINE, KR_LABEL } from "@/components/newyear/kr-ui";
import { premiumCheckoutPath } from "@/components/premium/checkout-path";
import { Patch, patchClass, PatchGrid } from "@/components/ui/Patch";
import type { CopyLocale } from "@/i18n/config";
import type { PremiumProduct } from "@/server/purchases/purchase-store";

import type { AdUnlockMessages } from "./messages";
import { RewardUnlockPanel } from "./RewardUnlockPanel";
import { uxKeyAd } from "./ux-key";

export interface RewardUnlockScreenProps {
  product: PremiumProduct;
  subjectId: string;
  locale: CopyLocale;
  unitPath: string;
  productName: string;
  intro: string | null;
  preview: { title: string; desc: string; excerpt: JSX.Element } | null;
  messages: AdUnlockMessages;
}

export function RewardUnlockScreen({ product, subjectId, locale, unitPath, productName, intro, preview, messages }: RewardUnlockScreenProps): JSX.Element | null {
  return (
    <PatchGrid columns={1}>
      <Patch tone="kr-yeonchija">
        <h1 className={`${KR_HEADLINE} break-keep`}>{productName}</h1>
        {intro !== null && <p className={`${KR_BODY} mt-3`}>{intro}</p>}
      </Patch>

      {preview !== null && (
        <div data-ui="patch" data-ux-key={epicUxKey("04", "preview_card")} className={patchClass("kr-saemosi")}>
          <h2 className={`${KR_BRAND} break-keep`}>{preview.title}</h2>
          <p className={`${KR_LABEL} mt-1 text-(--kr-text-muted)`}>{preview.desc}</p>
          <div className="mt-4">{preview.excerpt}</div>
        </div>
      )}

      <div data-ui="patch" data-ux-key={uxKeyAd("02", "reward_block")} className={patchClass("kr-saemosi")}>
        <RewardUnlockPanel
          screen="02"
          product={product}
          subjectId={subjectId}
          locale={locale}
          unitPath={unitPath}
          messages={messages}
          detailHref={premiumCheckoutPath(product, locale, subjectId)}
        />
      </div>
    </PatchGrid>
  );
}
