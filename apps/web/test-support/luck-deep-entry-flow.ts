// 시험 진입점이라 운영 코드가 import 하지 않는다.
//
// 결과 페이지의 luck-deep 진입(시기 특징 아래 또는 유료 안내 자리)을 따라가 결제가 무엇을 여는지 본다(ADR-0027 6절).
// 관찰 꼴은 paid-entry-flow.ts 의 PaidEntryCheckoutObservation 과 칸이 하나씩 맞는다.
//
// luck-deep 은 따로 된 결제 화면 없이 결과 페이지 안 결제 구획(`#paywall` 의 Paywall)에서 판다(TASK-0a 대응표 13행).
// 그래서 "결제 화면이 열린다" 는 진입이 가리키는 곳이 같은 페이지 렌더 트리의 결제 구획이고 그 구획이 결제 폼을 그린다는 뜻이다.
// - 시기 진입("timing"): LuckDeepEntry 의 목적지를 `luckDeepCheckoutTarget` 으로 구해 따라간다.
// - 유료 안내 자리("paid_slot"): 결제 구획(Paywall)이 있으면 그 폼이 곧 진입이다. 없으면 안내 자리(OfferArea)의 구매 버튼 주소를 따라간다.
// 주소가 `#paywall` 이면 결제 구획, `#gender-pick` 이면 성별 고르기(결제 전 단계라 상품만 정해지고 결제 폼은 아직 없다)다.
// 그 밖의 주소(생년월일 입력 화면)는 결제를 열지 않는다.
//
// 시험 파일이 먼저 가려야 하는 모듈은 paid-entry-flow.ts 와 같다.
import type { Locale as AppLocale } from "@crossfate/narrate";
import { isValidElement, type ComponentProps, type ReactElement, type ReactNode } from "react";

import { GenderPick } from "@/components/GenderPick";
import { OfferArea } from "@/components/global-launch/OfferArea";
import { Paywall } from "@/components/Paywall";
import { LuckDeepEntry } from "@/components/result-layout/LuckDeepEntry";
import { luckDeepCheckoutHref, luckDeepCheckoutTarget } from "@/components/result-layout/luck-deep-checkout-target";
import { resultPageElement } from "@/components/result-layout/result-page-element";
import type { SupportedLocale } from "@/i18n/config";

export interface CheckoutScreenObservation {
  opened: boolean;
  product: string | null;
  subjectId: string | null;
}

type AnyElement = ReactElement<Record<string, unknown>>;

/** 렌더 트리에서 `type` 이 같은 첫 요소를 찾는다. 자식뿐 아니라 요소를 담은 prop(paidSlot·luckDeepEntry 등)도 훑는다. */
function findElement(node: unknown, type: unknown): AnyElement | null {
  if (Array.isArray(node)) {
    for (const child of node) {
      const found = findElement(child, type);
      if (found) return found;
    }
    return null;
  }
  if (!isValidElement<Record<string, unknown>>(node)) return null;
  if (node.type === type) return node;
  for (const value of Object.values(node.props)) {
    if (value === null || typeof value !== "object") continue;
    const found = findElement(value as ReactNode, type);
    if (found) return found;
  }
  return null;
}

const NOT_OPENED: CheckoutScreenObservation = { opened: false, product: null, subjectId: null };

/** 같은 페이지 안 주소(`#paywall`·`#gender-pick`)를 따라가 그 자리가 무엇을 그리는지 본다. */
function followHref(tree: ReactNode, href: string): CheckoutScreenObservation {
  if (href === "#paywall") {
    const paywall = findElement(tree, Paywall);
    if (!paywall) return NOT_OPENED;
    const props = paywall.props as unknown as ComponentProps<typeof Paywall>;
    if (props.sale?.kind === "unavailable") return NOT_OPENED;
    return { opened: true, product: props.product.id, subjectId: props.targetId };
  }
  if (href.startsWith("#")) {
    const pick = findElement(tree, GenderPick);
    if (!pick) return NOT_OPENED;
    const props = pick.props as unknown as ComponentProps<typeof GenderPick>;
    return { opened: false, product: props.product.id, subjectId: props.readingId };
  }
  return NOT_OPENED;
}

export async function followLuckDeepEntryForTest(input: {
  locale: AppLocale;
  resultId: string;
  entry: "timing" | "paid_slot";
}): Promise<CheckoutScreenObservation> {
  const tree = await resultPageElement(input.locale as SupportedLocale, input.resultId);

  if (input.entry === "timing") {
    const entry = findElement(tree, LuckDeepEntry);
    if (!entry) throw new Error(`결과 ${input.resultId} 에서 시기 아래 luck-deep 진입을 찾지 못했습니다`);
    const props = entry.props as unknown as ComponentProps<typeof LuckDeepEntry>;
    return followHref(tree, luckDeepCheckoutHref(luckDeepCheckoutTarget(props.locale, props.resultId, props.render)));
  }

  if (findElement(tree, Paywall)) return followHref(tree, "#paywall");
  const offer = findElement(tree, OfferArea);
  if (!offer) throw new Error(`결과 ${input.resultId} 에서 유료 안내 자리의 결제 진입을 찾지 못했습니다`);
  const checkoutHref = (offer.props as unknown as ComponentProps<typeof OfferArea>).checkoutHref;
  return typeof checkoutHref === "string" ? followHref(tree, checkoutHref) : NOT_OPENED;
}
