/**
 * 1,000원 소원지의 모바일 결제 복귀다.
 *
 * 주소의 번호는 줄에 공개된 값이다. `paymentId` 가 그 줄의 결제 번호와 같을 때만 열쇠와 소유 쿠키를 준다.
 * 이 확인이 없으면 누구나 접힌 글을 연다. 카드 앱에서 다른 브라우저로 돌아와도 내 소원지가 되게 쿠키를 함께 준다.
 */
import { wishSetCookieValue } from "@/lib/ownership";
import { readPaymentConfig } from "@/lib/payment/env";

import { getPaidWishStore } from "./get-wish-store";
import { confirmWish, type WishSettleDeps } from "./settle";
import type { WishRecord } from "./wish-store";

const PAYMENT_ID_PATTERN = /^[A-Za-z0-9_-]{1,64}$/;
const WAITING = "/bell/wish?pay=checking";
const STOPPED = "/bell/wish?pay=stopped";

type ReturnDeps = Partial<Pick<WishSettleDeps, "store" | "now" | "fetchImpl">>;

/** 결제창이 주소에 붙여 보낸 오류 코드다. 누구나 지어낼 수 있는 값이라 기록에만 쓰고 코드 꼴이 아니면 버린다. */
function codesOf(params: URLSearchParams): string {
  const codes = ["code", "pgCode"].map((name) => params.get(name) ?? "").filter((value) => /^[A-Za-z0-9_.-]{1,40}$/.test(value));
  return codes.length === 0 ? "코드 없음" : codes.join(" ");
}

function go(location: string, cookie: string | null = null): Response {
  const headers = new Headers({ Location: location, "cache-control": "no-store" });
  if (cookie !== null) headers.set("Set-Cookie", cookie);
  return new Response(null, { status: 303, headers });
}

export async function handleWishReturn(request: Request, id: string, { store, now = new Date(), fetchImpl }: ReturnDeps = {}): Promise<Response> {
  const { searchParams } = new URL(request.url);
  const paymentId = searchParams.get("paymentId") ?? "";
  if (!PAYMENT_ID_PATTERN.test(paymentId)) return go(WAITING);

  let wish: WishRecord | null = null;
  try {
    const wishes = store ?? getPaidWishStore();
    const found = await wishes.findByPayment(paymentId);
    if (found === null || found.id !== id) return go(WAITING);
    wish = found;
    const mine = async (query = "") => go(`/wish/${found.key}${query}`, await wishSetCookieValue(found.id, now));

    const config = readPaymentConfig();
    if (config.mode !== "portone") return await mine("?pay=checking");
    // 주소에 `code` 가 붙어 와도 돈이 나갔을 수 있다. 먼저 포트원에 묻는다.
    const settled = await confirmWish({ paymentId }, { store: wishes, config, now, fetchImpl });
    if (settled.kind === "hung") return await mine();
    if (settled.kind === "not_paid") {
      console.warn(`[wish] 결제하지 않고 돌아옴 ${paymentId}: ${codesOf(searchParams)}`);
      return go(STOPPED);
    }
    if (settled.kind === "refused") {
      console.error(`[wish] 결제 복귀 거절 ${paymentId}: ${settled.code}`);
      return go(WAITING);
    }
    return await mine("?pay=checking");
  } catch (error) {
    console.error(`[wish] 결제 복귀 처리 실패 ${paymentId}: ${error instanceof Error ? error.name : "unknown"}`);
    if (wish === null) return go(WAITING);
    return go(`/wish/${wish.key}?pay=checking`, await wishSetCookieValue(wish.id, now).catch(() => null));
  }
}
