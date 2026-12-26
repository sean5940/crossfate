/**
 * 1,000원 소원지의 새벽 청소다. 웹훅을 놓친 결제를 다시 묻고 내지 않은 글을 지우고 끝난 철의 줄을 지운다.
 * 하루가 지난 줄부터 지우므로 내지 않은 글은 두 번 물은 뒤 사흘 안에 사라진다.
 * worker.ts 가 부르므로 `@/` 별칭 없이 상대 경로로 가져온다.
 */
import type { PaymentConfig } from "../../lib/payment/config";
import { WISH_ERASE_AT } from "../../lib/wish/product";
import { confirmWish, type WishSettle } from "./settle";
import type { PaidWishStore } from "./wish-store";

/** 하룻밤에 포트원에 묻는 줄의 끝이다. 넘치면 다음 날 이어 묻는다. */
const ASK_LIMIT = 500;
/** 한꺼번에 묻는 줄의 수다. */
const ASK_TOGETHER = 5;
const MS_PER_DAY = 86_400_000;

type Fate = "keep" | "drop" | "blank";

export interface WishCleanupDeps {
  store: PaidWishStore;
  config: PaymentConfig;
  now: Date;
  fetchImpl?: typeof fetch;
}

/** 답을 보고 줄을 어떻게 할지 정한다. */
function fateOf(settled: WishSettle, { old, over }: { old: boolean; over: boolean }): Fate {
  if (settled.kind === "refused" && settled.code === "cancelled") return "drop";
  if (settled.kind === "not_paid") return old || over ? "drop" : "keep";
  // 돈을 받은 줄은 환불이 끝날 때까지 둔다. 글은 쓸 일이 없어 비운다.
  if (settled.kind === "refused" || settled.kind === "paid_not_hung") return old || over ? "blank" : "keep";
  return "keep";
}

async function askDrafts({ store, config, now, fetchImpl }: WishCleanupDeps, over: boolean): Promise<string> {
  if (config.mode !== "portone") {
    const left = await store.countDrafts();
    if (left > 0) console.error(`[wish] 결제 설정이 없어 안 걸린 소원지 ${left}건을 묻지 못했습니다`);
    return `안 걸린 소원지 ${left}건을 묻지 못함`;
  }
  const deps = { store, config, now, fetchImpl };
  // 묻는 사이에 결제를 다시 시작하면 만든 때가 새로 적힌다. 이때보다 뒤에 만든 줄은 지우거나 비우지 않는다.
  const before = new Date(over ? now.getTime() : now.getTime() - MS_PER_DAY);
  const drafts = await store.drafts(ASK_LIMIT);
  const done = { hung: 0, drop: 0, blank: 0, unknown: 0 };

  for (let at = 0; at < drafts.length; at += ASK_TOGETHER) {
    const fates = await Promise.all(
      drafts.slice(at, at + ASK_TOGETHER).map(async ({ id, paymentId, createdAt }) => {
        let settled: WishSettle = { kind: "unknown" };
        try {
          settled = await confirmWish({ paymentId }, deps);
        } catch (error) {
          console.error(`[wish] 새벽 확인 실패 ${paymentId}: ${error instanceof Error ? error.name : "unknown"}`);
        }
        if (settled.kind === "hung" || settled.kind === "unknown") done[settled.kind] += 1;
        if (settled.kind === "paid_not_hung" || (settled.kind === "refused" && settled.code !== "cancelled")) {
          console.error(`[wish] 돈은 받았는데 걸리지 않은 소원지 ${paymentId}: ${settled.kind === "refused" ? settled.code : settled.kind}`);
        }
        return { id, fate: fateOf(settled, { old: Date.parse(createdAt) <= before.getTime(), over }) };
      }),
    );
    for (const fate of ["drop", "blank"] as const) {
      const ids = fates.filter((one) => one.fate === fate).map(({ id }) => id);
      if (ids.length === 0) continue;
      done[fate] += await (fate === "drop" ? store.dropDrafts(ids, before) : store.blankDrafts(ids, before));
    }
  }
  return `물은 ${drafts.length}건 가운데 건 것 ${done.hung}, 지운 것 ${done.drop}, 글만 비운 것 ${done.blank}, 모르는 것 ${done.unknown}. 안 걸린 채 남은 것 ${await store.countDrafts()}건`;
}

export async function cleanWishes(deps: WishCleanupDeps): Promise<void> {
  const { store, now } = deps;
  const over = now >= WISH_ERASE_AT;
  try {
    // 지우기로 약속한 글부터 지운다. 포트원에 묻다가 실패해도 약속은 지켜진다.
    const refunded = await store.blankRefunded();
    if (over) await store.eraseAll();
    const asked = await askDrafts(deps, over);
    console.log(`소원지 정리: ${asked}, 환불로 내린 것 ${refunded}건${over ? ", 끝난 철의 소원지를 모두 지움" : ""}`);
  } catch (error) {
    // 0017 이관을 아직 적용하지 않은 DB 다. 지울 것이 없다.
    if (error instanceof Error && /no such table/i.test(error.message)) return;
    // 부르는 쪽이 오류를 통째로 로그에 찍으므로 이름만 옮겨 던진다.
    throw new Error(`소원지 정리 실패: ${error instanceof Error ? error.name : "unknown"}`);
  }
}
