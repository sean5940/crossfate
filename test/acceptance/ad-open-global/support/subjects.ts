/**
 * 결과 시드 `seedSubject` 와 그 결과를 읽어 주는 `@/lib/db` 대체 값이다 (테스트 계획 1절 「결과 시드」).
 *
 * Source 에는 `seedSubject` 가 없다(TASK-0a 기록 (다)). 앞 에픽 페이지 시험이 결과를 마련하는 길
 * (`integration_test/acceptance/open-to-unlock/support/page-env.ts` 의 `libDbModule`)과 같은 꼴로 `store()` 를 메모리 대역으로 바꾼다.
 * `getReading`·`getMatch` 는 시드한 아이디에만 결과를 내고 `findPurchase` 는 늘 null 을 낸다. 쓰기는 저장하지 않는다.
 * jsdom 루트라 `sqliteD1()` 을 들이지 않는다.
 *
 * 페이지를 렌더하는 시험 파일은 머리에 아래 줄을 복사한다.
 *
 *   vi.mock("@/lib/db", async (importOriginal) => ({
 *     ...(await importOriginal<object>()),
 *     ...(await import("./support/subjects")).libDbAdModule,
 *   }));
 */

import type { PremiumProduct } from "@/server/purchases/purchase-store";

import { PII } from "./constants";

const SAVED_AT = "2026-11-02T01:00:00.000Z";

interface SeededReading {
  id: string;
  nickname?: string;
  input: { date: string; time: string; gender: "female" | "male" };
  createdAt: string;
}

interface SeededMatch {
  id: string;
  a: string;
  b: string;
  createdAt: string;
}

const readings = new Map<string, SeededReading>();
const matches = new Map<string, SeededMatch>();
let counter = 0;

/** 결과 아이디 꼴(base64url 8자)의 새 아이디다. */
function nextId(head: string): string {
  counter += 1;
  return `${head}seed${String(counter).padStart(3, "0")}`;
}

export interface SeedSubjectInput {
  product: PremiumProduct;
  birth?: string;
  name?: string;
  place?: string;
  locale?: "ko" | "en";
}

/**
 * luck-deep 이면 개인 결과 하나, match-deep 이면 결과 둘을 이은 궁합 하나를 만들고 그 아이디를 낸다.
 * 결과에는 시각과 성별을 넣는다. 결제 화면은 성별 없는 결과를 결과 화면으로 돌려보내서
 * TC-002 (1) 의 결제 모드 대조 렌더가 던지지 않게 하려는 것이다(node 루트 `support/helpers.ts` 의 시드와 같은 값).
 */
export function seedSubject(input: SeedSubjectInput): string {
  const reading = (gender: "female" | "male"): SeededReading => {
    const id = nextId("R");
    const saved = {
      id,
      nickname: input.name ?? PII[2],
      input: { date: input.birth ?? PII[0], time: "08:30", gender },
      createdAt: SAVED_AT,
    };
    readings.set(id, saved);
    return saved;
  };
  if (input.product === "luck-deep") return reading("female").id;
  const a = reading("female");
  const b = reading("male");
  const id = nextId("M");
  matches.set(id, { id, a: a.id, b: b.id, createdAt: SAVED_AT });
  return id;
}

/** `@/lib/db` 대체에 펼치는 값이다. */
export const libDbAdModule = {
  store: () => ({
    kind: "file" as const,
    saveReading: async () => ({ id: "saved", input: { date: PII[0] }, createdAt: SAVED_AT }),
    getReading: async (id: string) => readings.get(id) ?? null,
    deleteReading: async () => true,
    saveMatch: async (a: string, b: string) => ({ id: "saved", a, b, createdAt: SAVED_AT }),
    listMatchesOf: async () => [],
    findMatchBetween: async () => null,
    deleteMatch: async () => undefined,
    getMatch: async (id: string) => matches.get(id) ?? null,
    findPurchase: async () => null,
    recordPurchase: async () => {
      throw new Error("libDbAdModule: 이 시험은 구매 기록을 쓰지 않는다");
    },
    markPurchaseRefunded: async () => null,
    purgeExpired: async () => ({ readings: 0, purchases: 0 }),
  }),
};
