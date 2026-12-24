/**
 * 광고 모드 결제 화면 주소의 본문이다 (ADR-0037 2.2). `checkoutPageContent` 안에서 판매 판정보다 먼저 부른다.
 *
 * 광고 열기 제안(`ad_offer`)이면 상품 이름·소개·미리보기와 광고 열기 묶음을 그린다. 광고로 연 브라우저(`ad_unlocked`)면 상세 본문을 그린다.
 * 가격·결제 폼·판매 불가 안내 같은 결제 요소는 렌더 트리에 두지 않는다. 상품 문장과 미리보기 출처는 결제 갈래(`CheckoutScreen`)와 같다.
 */
import type { JSX } from "react";

import { products } from "@crossfate/narrate";

import { AdOpenedDetail } from "@/components/ad-unlock/AdOpenedDetail";
import { getAdUnlockMessages } from "@/components/ad-unlock/messages";
import { RewardUnlockScreen } from "@/components/ad-unlock/RewardUnlockScreen";
import { getMatchPaidItemsLabels } from "@/components/open-step/messages";
import type { CopyLocale } from "@/i18n/config";
import { loadAdOpenedDetail } from "@/server/ad-unlock/page-state";
import type { MonetizationSlot } from "@/server/ad-unlock/slot";
import type { PremiumProduct } from "@/server/purchases/purchase-store";

import { getCheckoutScreenMessages } from "./screen-messages";

export interface AdCheckoutInput {
  slot: Exclude<MonetizationSlot, { kind: "unchanged" }>;
  product: PremiumProduct;
  id: string;
  locale: CopyLocale;
  /** 미리보기에 넣을 리포트 한 부분을 만든다. 광고 열기 제안일 때만 부른다. */
  loadSubject: () => Promise<{ excerpt: JSX.Element }>;
}

export async function adCheckoutContent({ slot, product, id, locale, loadSubject }: AdCheckoutInput): Promise<JSX.Element> {
  const messages = getAdUnlockMessages(locale);
  if (slot.kind === "ad_unlocked") {
    const view = await loadAdOpenedDetail(product, id, locale, slot.expiresAt);
    return (
      <AdOpenedDetail
        view={view}
        subjectId={id}
        locale={locale}
        messages={messages}
        paidItemsLabels={product === "match-deep" ? getMatchPaidItemsLabels(locale) : undefined}
      />
    );
  }

  const subject = await loadSubject();
  const productInfo = products(locale)[product];
  const screenMessages = getCheckoutScreenMessages(locale);
  return (
    <RewardUnlockScreen
      product={product}
      subjectId={id}
      locale={locale}
      unitPath={slot.unitPath}
      productName={productInfo.name}
      intro={productInfo.tagline}
      preview={{ title: screenMessages.previewTitle, desc: screenMessages.previewDesc, excerpt: subject.excerpt }}
      messages={messages}
    />
  );
}
