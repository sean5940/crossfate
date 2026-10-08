/**
 * 모바일 결제창 복귀.
 *
 * 포트원이 `redirectUrl` 로 돌려보내면 서버가 결제를 확인한 뒤 결과·궁합 화면으로
 * 303 이동한다. 이동 주소는 `/result/<id>` 와 `/match/<id>` 두 모양뿐이라 열린
 * 리다이렉트가 되지 않는다. 결제 실패·취소·개발용 어댑터는 확인하지 않고
 * `?pay=failed` 를 붙여 돌려보낸다.
 */

import { findProduct } from "@crossfate/narrate";

import { isEnabledLocale, localePath } from "@/i18n/config";
import { paymentAdapter } from "@/lib/purchase";

function redirectTo(path: string): Response {
  return new Response(null, { status: 303, headers: { Location: path } });
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ locale: string; productId: string; targetId: string }> },
): Promise<Response> {
  const { locale, productId, targetId } = await params;
  if (!isEnabledLocale(locale)) return new Response(null, { status: 404 });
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
