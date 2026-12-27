/**
 * 메모리에 두는 소원지 저장소다. 로컬 개발 서버와 시험이 쓴다. 읽고 고치는 사이에 await 가 없어 차례가 겹치지 않는다.
 * 구매 표가 없으므로 구매도 여기에 함께 둔다.
 */
import { isAlive, isHidden, onLine } from "./view";
import type { PaidWishStore, WishPurchase, WishRecord, WishTarget } from "./wish-store";

type Kept = Omit<WishRecord, "purchase">;

export function createMemoryPaidWishStore(): PaidWishStore {
  const wishes = new Map<string, Kept>();
  /** 결제 번호마다 구매 하나다. `target` 은 소원지 번호다. */
  const purchases = new Map<string, WishPurchase & { target: string }>();

  const read = (wish: Kept): WishRecord => {
    const bought = purchases.get(wish.paymentId);
    const purchase = bought?.target === wish.id ? { paidAt: bought.paidAt, settled: bought.settled, refundedAt: bought.refundedAt } : null;
    return { ...wish, purchase };
  };
  const all = () => [...wishes.values()];
  const find = (match: (wish: Kept) => boolean) => {
    const wish = all().find(match);
    return wish ? read(wish) : null;
  };
  const patch = (id: string, next: Partial<Kept>) => {
    const wish = wishes.get(id);
    if (wish) wishes.set(id, { ...wish, ...next });
  };
  const alive = (target: WishTarget) => {
    const wish = find((w) => ("id" in target ? w.id === target.id : w.key === target.key));
    return wish !== null && isAlive(wish) ? wish : null;
  };
  const isStale = (id: string, before: Date) => {
    const wish = wishes.get(id);
    return wish !== undefined && wish.hungAt === null && (wish.createdAt <= before.toISOString() || wish.downBy !== null);
  };
  const byAge = (a: Kept, b: Kept) => a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id);

  return {
    async start({ id, key, paymentId, whom, body, openWanted, now, since, limit }) {
      if (all().filter((w) => w.hungAt === null && w.createdAt > since.toISOString()).length >= limit) return false;
      const empty = { review: null, reviewReason: null, reportedAt: null, linkReportedAt: null, reportCheckedAt: null, downBy: null, downReason: null, prayed: 0, hungAt: null };
      wishes.set(id, { id, key, paymentId, whom, body, openWanted, createdAt: now.toISOString(), ...empty });
      return true;
    },

    async rewrite(key, { whom, body, openWanted }, now) {
      const wish = find((w) => w.key === key);
      if (wish === null || wish.hungAt !== null || wish.downBy !== null || purchases.has(wish.paymentId)) return false;
      patch(wish.id, { whom, body, openWanted, createdAt: now.toISOString() });
      return true;
    },

    findByKey: async (key) => find((w) => w.key === key),
    findById: async (id) => find((w) => w.id === id),
    findByPayment: async (paymentId) => find((w) => w.paymentId === paymentId),

    async settle({ id, paymentId, paidAt, hang }) {
      const taken = purchases.has(paymentId) || [...purchases.values()].some(({ target }) => target === id);
      if (!taken) purchases.set(paymentId, { target: id, paidAt, settled: true, refundedAt: null });
      if (hang === null) return;
      const wish = find((w) => w.id === id && w.paymentId === paymentId);
      const purchase = wish?.purchase;
      if (!wish || !purchase || purchase.refundedAt !== null) return;
      if (wish.body !== hang.body || wish.openWanted !== hang.openWanted || wish.hungAt !== null || wish.downBy !== null) return;
      patch(id, { hungAt: hang.now.toISOString(), review: hang.review, reportCheckedAt: hang.checkedAt });
    },

    async refund(paymentId, now) {
      const bought = purchases.get(paymentId);
      if (bought && bought.refundedAt === null) purchases.set(paymentId, { ...bought, refundedAt: now.toISOString() });
      const wish = find((w) => w.paymentId === paymentId);
      if (wish) patch(wish.id, { downBy: wish.downBy ?? "refund", body: null });
    },

    countWaiting: async () => all().map(read).filter((w) => w.review === "wait" && isAlive(w)).length,

    line: async (limit) =>
      all()
        .map(read)
        .filter(isAlive)
        .sort((a, b) => a.prayed - b.prayed || (a.hungAt ?? "").localeCompare(b.hungAt ?? "") || a.id.localeCompare(b.id))
        .slice(0, limit)
        .map(onLine),

    async pray(target) {
      const wish = alive(target);
      if (wish === null) return null;
      patch(wish.id, { prayed: wish.prayed + 1 });
      return wish.prayed + 1;
    },

    async report(target, now) {
      const wish = alive(target);
      if (wish === null) return null;
      const at = now.toISOString();
      if ("id" in target) {
        if (!wish.openWanted || wish.review !== "ok") return null;
        patch(wish.id, { reportedAt: wish.reportedAt ?? at });
      } else {
        patch(wish.id, { linkReportedAt: wish.linkReportedAt ?? at });
      }
      return { hidden: isHidden({ ...wish, reportedAt: at }) };
    },

    async takeDown(id) {
      const wish = wishes.get(id);
      if (!wish || wish.hungAt === null || wish.downBy !== null) return false;
      patch(id, { downBy: "owner", body: null });
      return true;
    },

    drafts: async (limit) =>
      all()
        .filter((w) => w.hungAt === null)
        .sort(byAge)
        .slice(0, limit)
        .map(({ id, paymentId, createdAt }) => ({ id, paymentId, createdAt })),
    countDrafts: async () => all().filter((w) => w.hungAt === null).length,

    async dropDrafts(ids, before) {
      const stale = ids.filter((id) => isStale(id, before));
      for (const id of stale) wishes.delete(id);
      return stale.length;
    },
    async blankDrafts(ids, before) {
      const stale = ids.filter((id) => isStale(id, before));
      for (const id of stale) patch(id, { body: null });
      return stale.length;
    },

    async blankRefunded() {
      const refunded = all().filter((w) => (w.body !== null || w.downBy === null) && (purchases.get(w.paymentId)?.refundedAt ?? null) !== null);
      for (const wish of refunded) patch(wish.id, { downBy: wish.downBy ?? "refund", body: null });
      return refunded.length;
    },

    async eraseAll() {
      for (const wish of all()) {
        if (wish.hungAt === null) patch(wish.id, { body: null });
        else wishes.delete(wish.id);
      }
    },
  };
}
