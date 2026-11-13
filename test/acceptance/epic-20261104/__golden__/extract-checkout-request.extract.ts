// @vitest-environment node
/**
 * 상품 둘의 결제 제출이 결제 대행에 보낸 요청을 골든 JSON(`checkout-request.json`)으로 뽑는다 (TASK-0b 골든 추출).
 * 원천 커밋(7eb59099)에서만 돈다. 이 에픽의 새 심볼(`apps/web/test-support/epic-20261104*`)은 import 하지 않는다.
 * 일반 시험 실행에는 잡히지 않고 `vitest.extract.config.ts` 로만 돈다.
 *
 * 운영 `unlockReport` 를 결제 시작 폼과 같은 칸(`unlockReportFormForTest`)으로 한 번 부른다.
 * 결제 대행 대역은 결제창 요청 값을 돌려주고 받은 인자를 기록한다. 대역의 상수(`storeId`·`channelKey`·`paymentId`)는 골든에 담지 않는다.
 * 대상 아이디는 `<subject>` 로 바꿔 적는다.
 */

import { afterEach, describe, expect, it, vi } from "vitest";

import { getMessages } from "@/i18n/messages";
import { encodeCustomData } from "@/lib/payment/verify";
import * as purchase from "@/lib/purchase";
import { createFreeResultForTest, createMatchForTest, unlockReportFormForTest } from "@/test-support/locale-flows";
import type { PremiumProduct } from "@/server/purchases/purchase-store";

import { maskSubject } from "./read-golden";
import { writeGolden } from "./golden-write";

const world = vi.hoisted(() => ({ db: null as null | import("@/lib/db/d1").D1Database }));

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/lib/db", async () => {
  const { d1Store } = await import("@/lib/db/d1");
  return { d1Binding: () => world.db, store: () => d1Store(world.db!), storeKind: () => "d1" as const };
});
vi.mock("@/server/purchases/purchase-store", async (importOriginal) => {
  const { createD1PurchaseStore } = await import("@/server/purchases/d1-purchase-store");
  return { ...(await importOriginal<object>()), getPurchaseStore: () => createD1PurchaseStore(world.db!) };
});
vi.mock("@/node_modules/next/headers.js", async () => ({
  cookies: async () => ({ get: () => undefined, getAll: () => [], has: () => false, set: () => undefined, delete: () => undefined }),
  headers: async () => new Headers(),
}));
vi.mock("@/node_modules/next/cache.js", () => ({ revalidatePath: () => undefined, revalidateTag: () => undefined }));

vi.setConfig({ testTimeout: 120_000 });

const PRODUCTS: readonly PremiumProduct[] = ["luck-deep", "match-deep"];

afterEach(() => vi.restoreAllMocks());

async function freshWorld(): Promise<void> {
  const { numberedD1 } = await import("@/lib/__tests__/numberedD1");
  world.db = numberedD1();
}

/** 상품의 결제 대상을 만든다. 결과와 궁합은 같은 저장소 대역에 들어간다. */
async function createSubject(product: PremiumProduct): Promise<string> {
  if (product === "luck-deep") {
    return (await createFreeResultForTest({ birthDate: "1990-05-17", birthTime: "08:30", locale: "ko", gender: "male" })).resultId;
  }
  return (await createMatchForTest({ inviterBirthDate: "1990-05-17", partnerBirthDate: "1985-11-03", locale: "ko" })).matchId;
}

interface Submission {
  shown: "consent_required" | "failed" | "opened";
  requests: Record<string, unknown>[];
  prepared: { productId: string; consentedAt: string | undefined }[];
}

/** 결제 시작 폼과 같은 칸으로 `unlockReport` 를 한 번 부른다. `consentChecked` 가 거짓이면 동의 칸을 뺀다. */
async function submit(product: PremiumProduct, subjectId: string, consentChecked: boolean): Promise<Submission> {
  const { unlockReport } = await import("@/app/actions");
  const formData = unlockReportFormForTest({ product, subjectId, locale: "ko" });
  if (!consentChecked) formData.delete("consent");

  const prepared: Submission["prepared"] = [];
  vi.spyOn(purchase, "paymentAdapter").mockImplementation(
    () =>
      ({
        live: false,
        notice: "devNotice",
        prepare: async ({ productId, targetId, orderName, amount, consentedAt }) => {
          prepared.push({ productId, consentedAt });
          return {
            ok: true,
            mode: "window",
            checkout: {
              storeId: "store-test",
              channelKey: "channel-test",
              paymentId: "payment-test-1",
              orderName,
              totalAmount: amount,
              customData: encodeCustomData(productId, targetId),
            },
          };
        },
        confirm: async () => ({ ok: false, retryable: false }),
      }) as ReturnType<typeof purchase.paymentAdapter>,
  );

  const result = await unlockReport({}, formData);
  if (result.checkout) return { shown: "opened", requests: [{ ...result.checkout }], prepared };
  const needConsent = result.error === getMessages("ko").ui.errors.needConsent;
  return { shown: needConsent ? "consent_required" : "failed", requests: [], prepared };
}

describe("결제 요청 골든", () => {
  it("checkout-request", async () => {
    const products: Record<string, unknown> = {};

    for (const product of PRODUCTS) {
      await freshWorld();
      const subjectId = await createSubject(product);

      const empty = await submit(product, subjectId, false);
      expect(empty.shown).toBe("consent_required");
      expect(empty.requests).toHaveLength(0);
      expect(empty.prepared).toHaveLength(0);

      const filled = await submit(product, subjectId, true);
      expect(filled.shown).toBe("opened");
      expect(filled.requests).toHaveLength(1);
      expect(filled.prepared).toHaveLength(1);
      const [request] = filled.requests;
      const consentedAt = filled.prepared[0]!.consentedAt;

      products[product] = maskSubject(
        {
          no_consent: { request_count: empty.requests.length, shown: empty.shown },
          consented: {
            request_count: filled.requests.length,
            request: {
              product: filled.prepared[0]!.productId,
              amount: request!.totalAmount,
              order_name: request!.orderName,
              custom_data: request!.customData,
            },
            checkout_keys: Object.keys(request!).sort(),
            consent_recorded: typeof consentedAt === "string" && !Number.isNaN(Date.parse(consentedAt)),
          },
        },
        subjectId,
      );
    }

    writeGolden("checkout-request.json", { products });
  });
});
