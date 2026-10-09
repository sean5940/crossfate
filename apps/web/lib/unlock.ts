/**
 * 유료 리포트를 여는 판정.
 *
 * `app/actions.ts` 의 `unlockReport` 에서 뽑았다. 서버 액션 파일은 `next/cache`·
 * `next/navigation`·소유 쿠키를 불러와서 Next 런타임 없이는 테스트할 수 없다. 여기는
 * 시계·대상 확인·열림 확인·어댑터를 받아 판정 순서만 지키고, 오류 문구와
 * `revalidatePath` 는 액션이 맡는다.
 *
 * 로컬 `next dev` 처럼 포트원 값이 없는 개발 환경(Worker 에서는 `PAYMENT_MODE=dev` 를
 * 명시한 때만)에서는 개발용 어댑터가 돈을 받지 않고 연다. 그 사실은 어댑터가 알려
 * 주고, 구매 기록에도 실제 결제가 아니었음을 남긴다. 포트원이 켜져 있으면 결제창을 열
 * 값만 돌려주고, 기록은 결제를 확인한 뒤에 한다(`confirmPayment`).
 *
 * 어댑터 타입은 `import type` 으로만 가져온다. 값으로 가져오면 테스트가 `lib/db` 와
 * Cloudflare 런타임까지 끌어온다.
 */

import type { Product, ProductId } from "@crossfate/narrate";

import type { PaymentAdapter, PaymentCheckout } from "./purchase";

export interface UnlockDeps {
  /** 서버 시각을 읽는 시계. 시험에서는 고정 시계를 넣는다. */
  now(): Date;
  /** 결제 대상(결과 또는 궁합)이 저장소에 있는가. */
  targetExists(productId: ProductId, targetId: string): Promise<boolean>;
  /** 환불하지 않은 구매가 이미 있는가. */
  isUnlocked(productId: ProductId, targetId: string): Promise<boolean>;
  /** 이미 열린 대상에서는 부르지 않는다. */
  adapter(): PaymentAdapter;
}

export type UnlockError = "badProduct" | "needConsent" | "payUnavailable" | "payFailed";

export type UnlockResult =
  | { ok: true; checkout?: PaymentCheckout }
  | { ok: false; error: UnlockError };

export async function unlockCore(
  deps: UnlockDeps,
  input: { product: Product | undefined; targetId: string; consent: boolean },
): Promise<UnlockResult> {
  const { product, targetId, consent } = input;
  if (!product || !targetId) return { ok: false, error: "badProduct" };

  // 청약철회 제한과 미리보기를 확인했다는 표시가 있어야 연다. 화면이 버튼을
  // 막아 두지만 요청을 직접 보내는 경우까지 여기서 막는다.
  if (!consent) return { ok: false, error: "needConsent" };

  // 서버가 확인 칸을 받은 시각이다. 동의 증빙이라 확인 칸 검사를 통과한 직후에 한 번만 읽는다.
  // 결제 준비와 기록에 같은 값을 넘기며 폼에서 받은 시각은 쓰지 않는다.
  const consentedAt = deps.now().toISOString();

  // 없는 결과·궁합의 구매 기록이나 결제창이 만들어지지 않게 한다.
  if (!(await deps.targetExists(product.id, targetId))) {
    return { ok: false, error: "badProduct" };
  }

  if (await deps.isUnlocked(product.id, targetId)) return { ok: true };

  const adapter = deps.adapter();
  const prepared = await adapter.prepare({
    productId: product.id,
    targetId,
    orderName: product.name,
    amount: product.price,
    consentedAt,
  });

  if (!prepared.ok) return { ok: false, error: "payUnavailable" };
  if (prepared.mode === "window") return { ok: true, checkout: prepared.checkout };

  const result = await adapter.confirm({ productId: product.id, targetId, consentedAt });
  if (!result.ok) return { ok: false, error: "payFailed" };
  return { ok: true };
}
