// 시험 진입점이라 운영 코드가 import 하지 않는다.
//
// 결과 페이지의 luck-deep 진입을 그 렌더의 판매 자리 주소와 견주고 그 주소를 따라가 결제가 무엇을 여는지 본다(ADR-0027·0029 6절).
//
// 렌더 트리를 얻는 길: 판매 화면 시험 진입점 `resultPageElement`(components/global-launch/__tests__/sale-screens.tsx, ADR-0012 6절).
//   나라와 판매 열림을 입력으로 정해 페이지를 그린 요소 트리를 받는다. 부른 쪽이 놓은 `request-cookie` 모듈 대체(문맥)는 바꾸지 않는다.
// 판매 자리는 페이지가 고른 값을 읽지 않고 트리에 그려진 요소로 다시 낸다.
//   결과 화면은 결제 구획과 구매 버튼을 걷고 안내 카드(PurchaseGuideCard)를 둔다. 카드가 그려지면 checkout_section 이다.
//   카드가 가리키는 주소는 결제 화면(`/result/<id>/checkout`)이고 진입도 같은 주소로 간다. 구매 버튼(offer_buy_button)은 이제 없다.
//   카드가 없고 GenderPick 만 있으면 gender_select, 아무것도 없으면 null 이다.
// 금액 글 둘은 서로 다른 길로 읽는다. 진입 글 안의 금액은 진입 글에서, 결제 화면 가격 칸의 금액은 같은 접속 문맥으로 그린
//   결제 화면에서 읽는다. 두 값을 가격 표기 함수로 만들지 않는다(같은 함수끼리 견주면 틀린 금액도 통과한다).
// 시험 파일이 먼저 가려야 하는 모듈은 sale-screens.tsx 머리말과 paid-entry-flow.ts 머리말을 따른다.
import { isValidElement, type ComponentProps, type ReactElement, type ReactNode } from "react";
import { renderToReadableStream } from "react-dom/server";
import { vi } from "vitest";

import { GenderPick } from "@/components/GenderPick";
import { withI18nProvider } from "@/components/open-step/refund-policy-page";
import { PurchaseGuideCard } from "@/components/premium/PurchaseGuideCard";
import { LuckDeepEntry } from "@/components/result-layout/LuckDeepEntry";
import type { LuckDeepCheckoutAnchor, LuckDeepSaleSpot } from "@/components/result-layout/luck-deep-checkout-href";
import { luckDeepCheckoutTarget } from "@/components/result-layout/luck-deep-checkout-target";
import { getTimingMessages } from "@/components/result-layout/timing-messages";
import { localePath, type CopyLocale, type SupportedLocale } from "@/i18n/config";
import { resolveSaleOffer } from "@/server/global-launch/sale-offer";
import { amountOfPriceCell, priceInEntryLabel } from "@/test-support/entry-price-text";
import type { PaidEntryCheckoutObservation } from "@/test-support/paid-entry-flow";

export interface LuckDeepEntryObservation {
  /** `[data-ux-key="ux.e2_e3_54_23.01.luck_deep_entry"]` 수. */
  entryCount: number;
  /** 진입 a 의 href. */
  entryHref: string | null;
  /** 그 렌더가 그린 luck-deep 판매 자리. 없으면 null. */
  saleSpot: LuckDeepSaleSpot | null;
  /** 그 렌더의 판매 자리 앵커 주소(같은 입력의 luckDeepCheckoutHref 값). saleSpot 이 null 이면 null. */
  saleSpotHref: string | null;
  /** 같은 페이지 유료 안내 자리 구매 버튼 a 의 href. 결과 화면에 구매 버튼이 없어 늘 null 이다(안내 카드 버튼 주소는 saleSpotHref). */
  buyButtonHref: string | null;
  /** 진입 글 안의 금액 글(`{price}` 자리). 진입이 없거나 틀에 `{price}` 가 없으면(en) null. */
  entryPriceLabel: string | null;
  /** 같은 접속 문맥(locale·country·salesOpen)의 결제 화면 가격 칸이 보이는 금액 글. 판매 제안이 sell 이 아니면 null. */
  salePriceLabel: string | null;
  /** 진입 안이나 진입 자체에 form·input[type=hidden]·button[type=submit] 이 있는가. */
  entryHasForm: boolean;
  /** entryHref 가 가리키는 자리. */
  anchor: LuckDeepCheckoutAnchor | null;
  /** 같은 페이지 앵커면 그 앵커 id 가 같은 렌더 안에 있는가. 다른 페이지 주소면 null. */
  targetFound: boolean | null;
  /** anchor 가 checkout_section 이면 결제 진입 결과, 아니면 null. */
  checkout: PaidEntryCheckoutObservation | null;
}

const SHARED_PROVIDER_WARNING = "Detected multiple renderers concurrently rendering the same context provider";

type AnyElement = ReactElement<Record<string, unknown>>;

/** 함수 컴포넌트를 부르지 않고 요소와 요소를 담은 prop(children·paidSlot·luckDeepEntry 등)만 따라가며 요소를 모은다. */
function elementsIn(node: ReactNode, found: AnyElement[] = []): AnyElement[] {
  if (Array.isArray(node)) {
    for (const child of node) elementsIn(child, found);
    return found;
  }
  if (!isValidElement<Record<string, unknown>>(node)) return found;
  found.push(node);
  for (const value of Object.values(node.props)) {
    if (Array.isArray(value) || isValidElement(value)) elementsIn(value as ReactNode, found);
  }
  return found;
}

/** 요소 타입을 이미 가려낸 뒤 그 컴포넌트의 prop 으로 읽는다. */
function propsOf<P>(element: AnyElement): P {
  return element.props as unknown as P;
}

function anchorOf(href: string | null, locale: CopyLocale, resultId: string): LuckDeepCheckoutAnchor | null {
  // 결제 구획이 결제 화면으로 옮겨 갔으므로 결제 화면 주소가 곧 결제 구획으로 가는 자리다.
  if (href === luckDeepCheckoutTarget(locale, resultId).href) return "checkout_section";
  if (href === "#gender-pick") return "gender_select";
  if (href === localePath(locale, "/birth")) return "birth_input";
  return null;
}

const PRICE_CELL_PATTERN = /data-ux-key="ux\.global_launch\.04\.price"[^>]*>([^<]*)</;

/**
 * 같은 접속 문맥의 결제 화면을 그려 가격 칸(`ux.global_launch.04.price`)의 글에서 금액 글만 읽는다.
 * 판매 제안이 sell 이 아니면 결제 화면에 그 칸이 없어 null 이다.
 */
async function readSalePriceLabel(input: { locale: "ko" | "en"; resultId: string; country: string | null; salesOpen?: boolean }): Promise<string | null> {
  const { saleContextOfInput } = await import("@/components/global-launch/__tests__/sale-screens");
  const { checkoutScreenElement } = await import("@/components/open-step/__tests__/premium-screens");

  const context = saleContextOfInput({ locale: input.locale, country: input.country, salesOpen: input.salesOpen });
  if (resolveSaleOffer(context, "luck-deep").kind !== "sell") return null;

  const element = await checkoutScreenElement({
    product: "luck-deep",
    subjectId: input.resultId,
    locale: input.locale,
    country: input.country,
    salesOpen: context.salesOpen,
    overseasSales: context.overseasSales,
    live: false,
  });
  const stream = await renderToReadableStream(element);
  await stream.allReady;
  const html = await new Response(stream).text();
  return amountOfPriceCell(PRICE_CELL_PATTERN.exec(html)?.[1] ?? null);
}

/**
 * 진입이 가는 결제 화면 본문(`checkoutPageContent`)만 브라우저 문서에 한 번 그렸다가 뗀다(ADR-0027·0029 6절, AC-e2-e3-54-23-022).
 * 그 화면이 그려질 때 나가는 checkout_view 는 결제 폼의 마운트 효과가 보낸다.
 * 결제 화면은 문구 문맥이 필요해 `withI18nProvider` 로 감싼다.
 * 결과 페이지 전체를 그리지 않는 것은 result_view 같은 다른 이벤트가 따라 나가는 것을 피하려는 것이다.
 * 효과가 돈 뒤 바로 떼고 담았던 컨테이너도 지워 뒤 단언이 세는 문서에 흔적을 남기지 않는다.
 * 같은 시험 프로세스에서 서버 렌더러가 먼저 그린 문맥을 브라우저 렌더러가 다시 그리면 React 개발 빌드가 경고를 낸다.
 * 운영에서는 한 프로세스에 두 렌더러가 없어 시험 환경에서만 나는 경고라 이 경고 하나만 걸러 `console.error` 오류 수에 넣지 않는다.
 */
async function mountCheckoutSectionOnce(locale: CopyLocale, resultId: string): Promise<void> {
  // 결제 화면 모듈은 판매 화면 시험 진입점(sale-screens)의 접속 문맥 대체가 걸린 뒤에 불러야 그 문맥을 읽는다(`assertCheckoutReadsInputSale`).
  const { checkoutPageContent } = await import("@/components/checkout/checkout-page");
  const content = await checkoutPageContent({ product: "luck-deep", id: resultId, locale, now: new Date() });
  const { render } = await import("@testing-library/react");
  const original = console.error;
  console.error = (...args: unknown[]) => {
    if (typeof args[0] === "string" && args[0].startsWith(SHARED_PROVIDER_WARNING)) return;
    original(...args);
  };
  let mounted: ReturnType<typeof render>;
  try {
    mounted = render(withI18nProvider(locale, content));
  } finally {
    console.error = original;
  }
  const { container, unmount } = mounted;
  unmount();
  container.remove();
}

/**
 * 결제 화면(`checkoutPageContent`)과 결제 진입 액션이 읽을 판매 문맥이 시험 입력으로 만든 문맥과 같은지 본다.
 * 판매 화면 시험 진입점(sale-screens)은 `access-country-source` 를 모듈 대체해 마지막 `resultPageElement` 입력의 문맥을 낸다.
 * 결제 화면 모듈을 그 대체가 걸린 뒤에 불러야 하므로 이 파일과 `paid-entry-flow` 는 결제 화면을 함수 안에서 늦게 불러온다.
 * 대체가 안 걸린 채 실제 요청 문맥을 읽으면 조용히 다른 화면을 열지 않고 여기서 던진다.
 */
async function assertCheckoutReadsInputSale(input: { locale: "ko" | "en"; country: string | null; salesOpen?: boolean }): Promise<void> {
  const { saleContextOfInput } = await import("@/components/global-launch/__tests__/sale-screens");
  const { getSaleContext } = await import("@/server/global-launch/access-country-source");
  const expected = saleContextOfInput({ locale: input.locale, country: input.country, salesOpen: input.salesOpen });
  const seen = await getSaleContext(input.locale);
  if (JSON.stringify(seen) !== JSON.stringify(expected)) {
    throw new Error(
      `followLuckDeepEntryForTest: 결제 화면이 읽을 판매 문맥 ${JSON.stringify(seen)} 가 시험 입력 문맥 ${JSON.stringify(expected)} 와 다르다`,
    );
  }
}

export async function followLuckDeepEntryForTest(input: {
  locale: SupportedLocale;
  resultId: string;
  country?: string | null;
  salesOpen?: boolean;
}): Promise<LuckDeepEntryObservation> {
  const locale = input.locale;
  if (locale !== "ko" && locale !== "en") {
    throw new Error(`followLuckDeepEntryForTest: 판매 화면 시험 진입점은 ko·en 만 그린다(${locale})`);
  }
  // 시험 진입점 모듈이 접속 나라 읽기를 대체하므로 페이지 모듈보다 먼저 불러야 한다.
  const { resultPageElement } = await import("@/components/global-launch/__tests__/sale-screens");
  const { submitPaidCheckoutEntryForTest } = await import("@/test-support/paid-entry-flow");

  const country = input.country ?? null;
  const tree = await resultPageElement({ locale, country, salesOpen: input.salesOpen, id: input.resultId });
  const elements = elementsIn(tree);
  const entries = elements.filter((element) => element.type === LuckDeepEntry);
  const guideCard = elements.find((element) => element.type === PurchaseGuideCard);
  const genderPick = elements.find((element) => element.type === GenderPick);

  const saleSpot: LuckDeepSaleSpot | null =
    guideCard !== undefined ? "checkout_section" : genderPick !== undefined ? "gender_select" : null;

  // 카드가 있으면 진입과 카드가 같은 결제 화면 주소로 간다. 성별 고르기만 있는 렌더는 그 자리 앵커다.
  const saleSpotHref =
    saleSpot === null ? null : saleSpot === "checkout_section" ? luckDeepCheckoutTarget(locale, input.resultId).href : "#gender-pick";

  const firstEntry = entries[0];
  const entryProps = firstEntry === undefined ? undefined : propsOf<ComponentProps<typeof LuckDeepEntry>>(firstEntry);
  const entryHref = entryProps?.href ?? null;
  const entryHasForm =
    entryProps === undefined
      ? false
      : elementsIn(LuckDeepEntry(entryProps)).some(
          (element) => element.type === "form" || element.type === "input" || element.type === "button",
        );
  const entryPriceLabel =
    entryProps === undefined ? null : priceInEntryLabel(getTimingMessages(locale).entryLabel, entryProps.label);
  const salePriceLabel = await readSalePriceLabel({ locale, resultId: input.resultId, country, salesOpen: input.salesOpen });
  const anchor = anchorOf(entryHref, locale, input.resultId);
  // 결제 화면 주소는 다른 페이지라 같은 페이지 앵커 확인 대상이 아니다.
  const targetFound =
    entryHref === null || !entryHref.startsWith("#") ? null : entryHref === "#gender-pick" ? genderPick !== undefined : false;

  let checkout: PaidEntryCheckoutObservation | null = null;
  if (anchor === "checkout_section") {
    // 결제 화면도 결과 화면과 같은 시험 입력 판매 문맥(접속 나라·판매 스위치)으로 연다. 실제 요청 문맥으로 열면
    // 판매가 닫힌 영어 판은 404 이고 해외 접속은 다른 판매 제안이라 결제창이 열리지 않는다.
    await assertCheckoutReadsInputSale({ locale, country, salesOpen: input.salesOpen });
    if (typeof document !== "undefined") await mountCheckoutSectionOnce(locale, input.resultId);
    // 인수 시험이 `@/app/actions` 를 빈 함수로 대체하므로 실제 서버 액션을 골라 결제 진입에 넘긴다.
    const { unlockReport } = await vi.importActual<typeof import("@/app/actions")>("@/app/actions");
    checkout = await submitPaidCheckoutEntryForTest({ locale, resultId: input.resultId, unlockReport });
  }

  return {
    entryCount: entries.length,
    entryHref,
    saleSpot,
    saleSpotHref,
    // 구매 버튼(OfferArea)은 결과 화면에서 걷혔다. 카드 버튼 주소는 saleSpotHref 와 같다.
    buyButtonHref: null,
    entryPriceLabel,
    salePriceLabel,
    entryHasForm,
    anchor,
    targetFound,
    checkout,
  };
}
