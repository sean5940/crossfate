/**
 * 모바일 결제창 복귀.
 *
 * 포트원이 `redirectUrl` 로 돌려보내면 서버가 결제를 확인한 뒤 결과·궁합 화면으로
 * 303 이동한다. 이동 주소는 `/result/<id>` 와 `/match/<id>` 두 모양뿐이라 열린
 * 리다이렉트가 되지 않는다. 결제 실패·취소·개발용 어댑터는 확인하지 않고
 * `?pay=failed` 를 붙여 돌려보낸다.
 */

import { findProduct, type Locale } from "@crossfate/narrate";

import { isEnabledLocale, localePath } from "@/i18n/config";
import { paymentAdapter } from "@/lib/purchase";
import { confirmPeriodCheckout } from "@/server/fortune-calendar/period-checkout";
import { isPeriodProduct, periodReturnPath } from "@/server/fortune-calendar/products";
import type { PeriodProduct } from "@/server/purchases/purchase-store";
import { systemClock } from "@/server/time";

function redirectTo(path: string): Response {
  return new Response(null, { status: 303, headers: { Location: path } });
}

/**
 * 기간 상품(week-deep·year-deep) 복귀. 요청의 paymentId 는 구매 행 id 다.
 * 이미 확정된 구매라도 저장된 결제 키가 요청의 paymentId 와 같으면 새로고침으로 보고 성공 주소로 보낸다.
 * group-deep 은 TASK-16 이 붙일 때까지 404 다.
 */
async function periodReturn(
  request: Request,
  { locale, productId, targetId }: { locale: Locale; productId: PeriodProduct; targetId: string },
): Promise<Response> {
  if (productId === "group-deep") return new Response(null, { status: 404 });

  const screen = productId === "week-deep" ? "match" : "result";
  const failed = `${localePath(locale, `/${screen}/${encodeURIComponent(targetId)}/checkout`)}?pay=failed`;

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

  return redirectTo(
    periodReturnPath({
      product: productId,
      subjectId: targetId,
      locale,
      periodKey: purchase.periodKey,
      now: systemClock.now(),
    }),
  );
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ locale: string; productId: string; targetId: string }> },
): Promise<Response> {
  const { locale, productId, targetId } = await params;
  if (!isEnabledLocale(locale)) return new Response(null, { status: 404 });
  if (isPeriodProduct(productId)) return periodReturn(request, { locale, productId, targetId });
  const product = findProduct(productId, locale);
  if (!product) return new Response(null, { status: 404 });

  const screen = product.id === "match-deep" ? "match" : "result";
  const base = localePath(locale, `/${screen}/${encodeURIComponent(targetId)}`);
  const failed = `${base}?pay=failed`;

  const query = new URL(request.url).searchParams;
  const paymentId = query.get("paymentId");
  if (query.has("code") || !paymentId) return redirectTo(failed);

  // 개발용 어댑터는 결제창을 거치지 않는다. 이 주소로 열리면 안 된다.
  const adapter = paymentAdapter();
  if (!adapter.live) return redirectTo(failed);

  const confirmed = await adapter.confirm({ productId: product.id, targetId, paymentId });
  return redirectTo(confirmed.ok ? base : failed);
}
