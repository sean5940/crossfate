/**
 * 모바일 결제창 복귀.
 *
 * 포트원이 `redirectUrl` 로 돌려보내면 서버가 결제를 확인한 뒤 결과·궁합 화면으로
 * 303 이동한다. 이동 주소는 `/result/<id>`·`/match/<id>` 와 그 아래 결제 화면뿐이라 열린
 * 리다이렉트가 되지 않는다. 결제 실패·취소·개발용 어댑터는 확인하지 않고
 * 결제 화면에 `?pay=failed` 를 붙여 돌려보낸다. 결제가 됐는지 모르면 `?pay` 없이 상품 화면으로 보낸다.
 * 1,000원 소원지는 `server/wish/return.ts` 가 맡는다.
 */

import { findProduct, type Locale, type ProductId } from "@crossfate/narrate";

import { isEnabledLocale, localePath } from "@/i18n/config";
import { paymentAdapter } from "@/lib/purchase";
import { WISH_PRODUCT } from "@/lib/wish/product";
import { confirmPeriodCheckout } from "@/server/fortune-calendar/period-checkout";
import { isPeriodProduct, periodConfirmRedirect } from "@/server/fortune-calendar/products";
import { confirmCheckoutPayment } from "@/server/payment/confirm-checkout";
import type { PeriodProduct } from "@/server/purchases/purchase-store";
import { systemClock } from "@/server/time";
import { handleWishReturn } from "@/server/wish/return";

function redirectTo(path: string): Response {
  return new Response(null, { status: 303, headers: { Location: path } });
}

/** 기간 상품이 열리는 화면이다. 결제 화면은 이 주소 뒤에 `/checkout` 이 붙는다. */
function periodScreen(locale: Locale, productId: PeriodProduct, targetId: string): string {
  const screen = productId === "week-deep" ? "match" : productId === "year-deep" ? "result" : "group";
  return localePath(locale, `/${screen}/${encodeURIComponent(targetId)}`);
}

/**
 * 기간 상품(week-deep·year-deep) 복귀. 요청의 paymentId 는 구매 행 id 다.
 * 이미 확정된 구매라도 저장된 결제 키가 요청의 paymentId 와 같으면 새로고침으로 보고 성공 주소로 보낸다.
 * group-deep 의 성공 주소는 구매자가 지금도 멤버인지에 따라 `periodConfirmRedirect` 가 정한다.
 */
async function periodReturn(
  request: Request,
  { locale, productId, targetId }: { locale: Locale; productId: PeriodProduct; targetId: string },
): Promise<Response> {
  const failed = `${periodScreen(locale, productId, targetId)}/checkout?pay=failed`;

  const query = new URL(request.url).searchParams;
  const paymentId = query.get("paymentId");
  if (query.has("code") || !paymentId) return redirectTo(failed);
  if (!paymentAdapter().live) return redirectTo(failed);

  const confirmed = await confirmPeriodCheckout({ paymentId, productId, targetId });
  const { purchase } = confirmed;
  const succeeded =
    confirmed.status === "confirmed" ||
    (confirmed.reason === "already_settled" && purchase?.paymentKey === paymentId);
  if (!succeeded || !purchase?.periodKey) return redirectTo(failed);

  return redirectTo(await periodConfirmRedirect({ purchase, locale, now: systemClock.now() }));
}

async function reportReturn(
  request: Request,
  { base, productId, targetId }: { base: string; productId: ProductId; targetId: string },
): Promise<Response> {
  // 결제가 안 됐다는 안내와 다시 결제하는 폼은 결제 화면에만 있다. 결과·궁합 화면으로 보내면 아무 말도 나오지 않는다.
  const failed = `${base}/checkout?pay=failed`;

  const query = new URL(request.url).searchParams;
  const paymentId = query.get("paymentId");
  if (query.has("code") || !paymentId) return redirectTo(failed);

  // 개발용 어댑터는 결제창을 거치지 않는다. 이 주소로 열리면 안 된다.
  const adapter = paymentAdapter();
  if (!adapter.live) return redirectTo(failed);

  const confirmed = await confirmCheckoutPayment({ productId, targetId, paymentId });
  // `retryable` 이면 포트원이 답하지 않아 결제가 됐는지 모른다. 다시 내라고 하면 두 번 낼 수 있어 상품 화면으로만 보낸다.
  return redirectTo(confirmed.ok || confirmed.retryable ? base : failed);
}

/** 로그에 남길 결제 번호다. 주소에서 온 값이라 결제 번호 꼴일 때만 적는다. */
function loggablePaymentId(request: Request): string {
  const paymentId = new URL(request.url).searchParams.get("paymentId") ?? "";
  return /^[A-Za-z0-9_-]{1,64}$/.test(paymentId) ? paymentId : "번호 없음";
}

/**
 * 확인하다 던지면 결제가 됐는지 우리도 모른다. 실패라고 말하지 않고 상품 화면으로만 보낸다.
 * 돈이 나갔으면 웹훅이 이어서 기록한다.
 * 오류 문장에는 저장소에 있던 글이 섞일 수 있어서 오류 이름만 남긴다.
 */
async function orScreen(
  request: Request,
  { productId, screen }: { productId: string; screen: string },
  answer: () => Promise<Response>,
): Promise<Response> {
  try {
    return await answer();
  } catch (error) {
    const name = error instanceof Error ? error.name : "unknown";
    console.error(`[payment] 결제 복귀 처리 실패 ${productId} ${loggablePaymentId(request)}: ${name}`);
    return redirectTo(screen);
  }
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ locale: string; productId: string; targetId: string }> },
): Promise<Response> {
  const { locale, productId, targetId } = await params;
  if (!isEnabledLocale(locale)) return new Response(null, { status: 404 });
  if (isPeriodProduct(productId)) {
    const screen = periodScreen(locale, productId, targetId);
    return orScreen(request, { productId, screen }, () => periodReturn(request, { locale, productId, targetId }));
  }
  // 소원지는 리포트 상품이 아니라 상품 표에 없다. 한국어 화면에서만 판다.
  if (productId === WISH_PRODUCT && locale === "ko") return handleWishReturn(request, targetId);
  const product = findProduct(productId, locale);
  if (!product) return new Response(null, { status: 404 });

  const base = localePath(locale, `/${product.id === "match-deep" ? "match" : "result"}/${encodeURIComponent(targetId)}`);
  return orScreen(request, { productId: product.id, screen: base }, () =>
    reportReturn(request, { base, productId: product.id, targetId }),
  );
}
