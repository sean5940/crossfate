/**
 * epic-20261104 인수 테스트의 출생 입력 픽스처와 결과·초대·궁합·구매 만들기 도우미다.
 *
 * DB 는 테스트 계획 1절 글자(`sqliteD1()`)가 아니라 TASK-0a 가 둔 `fixtureDb()` 다(`sqliteD1()` 을 `numberedD1` 로 감싼 것).
 * 구매 시드·초대·잠긴 궁합이 한 DB 를 봐야 하고 구매 저장소의 `?1` 자리표시를 `sqliteD1()` 만으로는 묶지 못해서다(구현 문서 판정 요약 1번).
 * apps/web 모듈은 함수 안에서 `await import("@/test-support/epic-20261104")` 로 가져온다.
 * 시험 파일 머리의 `server-only` 대체가 먼저 걸려야 하고 정적 import 는 그 대체보다 앞서 돌 수 있어서다.
 *
 * `vi.mock` 은 호이스팅 때문에 지원 모듈이 대신 걸 수 없다. 시험 파일이 머리에 아래 줄을 복사한다.
 * 상대 경로는 `integration_test/acceptance/epic-20261104/` 바로 아래 시험 파일 기준이다.
 * next 는 apps/web 에만 깔려 있어 루트 시험 파일에서는 `@/node_modules/…` 꼴로 건다.
 * `@/lib/db` 대체 값은 진입점 전체가 아니라 `fixtures` 모듈에서 가져온다. 진입점은 `forms` 가 페이지를 거쳐 `@/lib/db` 를 import 하므로 factory 안에서 순환한다.
 *
 *   vi.mock("server-only", () => ({}));
 *   vi.mock("@/node_modules/server-only/index.js", () => ({}));
 *   vi.mock("@/i18n/config", async (o) => (await import("./support/context")).englishConfigModule(await o<typeof import("@/i18n/config")>()));
 *   vi.mock("@/server/result-view/request-cookie", async () => (await import("./support/context")).requestCookieModule);
 *   vi.mock("@/server/paid-sale/paid-sale-gate", async (o) => (await import("./support/context")).paidSaleGateModuleOf(await o<object>()));
 *   vi.mock("@/lib/db", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureDbModule);
 *   vi.mock("@/server/purchases/purchase-store", async (o) => ({ ...(await o<object>()), ...(await import("@/test-support/epic-20261104/fixtures")).fixturePurchaseStoreModule }));
 *   vi.mock("@/node_modules/next/headers.js", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureHeadersModule);
 *   vi.mock("@/node_modules/next/navigation.js", async (o) => ({ ...(await o<object>()), ...(await import("../open-to-unlock/support/page-env")).navigationHooks }));
 *   vi.mock("@/node_modules/next/cache.js", async () => (await import("../open-to-unlock/support/page-env")).nextCacheModule);
 *   vi.setConfig({ testTimeout: 60_000 });
 *
 * 출생지는 앞 에픽 관례대로 `Seoul`·`Busan` 을 장소 이름 칸(`placeName`)에 담는다(`BirthFixtureInput` 이 출생지를 이 칸 하나로만 받는다).
 */

import { expect } from "vitest";

import type { BirthFixtureInput } from "@/components/start-intent/birth-flow";
import type { AppLocale } from "@/i18n/config";

import { resetEpicContext } from "./context";

/** P1: 모든 칸이 있다. */
export const P1: BirthFixtureInput = { birthDate: "1990-05-17", birthTime: "08:30", birthPlace: "Seoul", gender: "male", nickname: "별빛테스트" };
/** P2: 시각이 없고 닉네임이 없다. */
export const P2: BirthFixtureInput = { birthDate: "1985-11-03", birthPlace: "Seoul", gender: "female" };
/** P3: 성별이 없다. */
export const P3: BirthFixtureInput = { birthDate: "2001-02-03", birthTime: "23:40", birthPlace: "Busan", nickname: "QA두번째" };

/**
 * 폼 칸 name 값으로 옮긴다. `submitBirthForm` 의 칸 옮김과 같은 규칙이다.
 * 시각이 없으면 `unknownTime: "on"` 이고 성별·장소·닉네임은 있을 때만 키를 만든다.
 */
export function toFormValues(person: BirthFixtureInput): Record<string, string> {
  return {
    date: person.birthDate,
    ...(person.birthTime === undefined ? { unknownTime: "on" } : { time: person.birthTime }),
    ...(person.gender === undefined ? {} : { gender: person.gender }),
    ...(person.birthPlace === undefined ? {} : { placeName: person.birthPlace }),
    ...(person.nickname === undefined ? {} : { nickname: person.nickname }),
  };
}

export const P1_VALUES = toFormValues(P1);
export const P2_VALUES = toFormValues(P2);
export const P3_VALUES = toFormValues(P3);

/**
 * 초대 폼에 넣는 값이다. 초대 폼에는 출생지 칸(`placeName`)이 없어 폼 칸 이름에 없는 키를 넣으면 제출 도우미가 던진다.
 * 그래서 `toFormValues` 에서 출생지만 뺀다. 생년월일 입력 화면에 넣는 값은 `P2_VALUES` 를 쓴다.
 */
export function toInviteFormValues(person: BirthFixtureInput): Record<string, string> {
  const { placeName: _placeName, ...rest } = toFormValues(person);
  return rest;
}

export const P2_INVITE_VALUES = toInviteFormValues(P2);

function entry() {
  return import("@/test-support/epic-20261104");
}

/** 시험 DB 를 비우고 요청 쿠키를 없애고 브라우저·판매 문맥을 처음으로 돌린다. 시험마다 `beforeEach` 에서 부른다. */
export async function resetFixtureWorld(): Promise<void> {
  const { resetFixtureDb, setFixtureCookieHeader } = await entry();
  resetFixtureDb();
  setFixtureCookieHeader("");
  resetEpicContext();
}

/** 주소에서 쿼리와 해시를 떼고 마지막 비지 않은 칸을 낸다. 비면 던진다. */
export function matchIdFromPath(path: string): string {
  const last = path.split(/[?#]/)[0]!.split("/").filter((segment) => segment !== "").pop();
  if (last === undefined) throw new Error(`궁합 주소에서 아이디를 못 읽었다: ${JSON.stringify(path)}`);
  return last;
}

/** 생년월일 폼으로 결과를 만든다. 결과 아이디가 비지 않은 것을 먼저 단언한다. */
export async function createResult(person: BirthFixtureInput, locale: AppLocale = "ko"): Promise<{ resultId: string; location: string }> {
  const { submitBirthForm } = await import("@/components/start-intent/birth-flow");
  const created = await submitBirthForm({ locale, birth: person });
  expect(created.resultId, `${person.birthDate} 결과 아이디`).not.toBe("");
  return created;
}

/**
 * P1 결과로 초대를 만들고 P2 값으로 잠긴 궁합을 만든다.
 * 제출이 성공했고 궁합이 하나 생긴 것을 먼저 단언한 뒤 아이디와 주소를 낸다.
 */
export async function createLockedMatch(
  opts: { locale?: AppLocale } = {},
): Promise<{ resultId: string; inviteId: string; matchId: string; matchPath: string }> {
  const locale = opts.locale ?? "ko";
  const { seedInviteForTest, submitInviteFormForTest } = await entry();
  const { resultId } = await createResult(P1, locale);
  const { inviteId } = await seedInviteForTest(locale, resultId);

  const observed = await submitInviteFormForTest({ locale, inviteId, values: P2_INVITE_VALUES, store: "ok" });

  expect(observed.outcome.ok, "초대 폼 제출 결과").toBe(true);
  expect(observed.created, "생긴 궁합 수").toBe(1);
  if (!observed.outcome.ok) throw new Error("초대 폼 제출이 실패했다");
  return { resultId, inviteId, matchId: matchIdFromPath(observed.outcome.path), matchPath: observed.outcome.path };
}

/** 결제가 확인된 구매를 시드하고 구매 저장소에서 되읽어 확인 시각과 열람 시각을 단언한다. */
async function seedConfirmedPurchase(product: "luck-deep" | "match-deep", subjectId: string, openedAt: Date | null): Promise<void> {
  const { seedPurchaseForTest, fixturePurchaseStoreModule } = await entry();
  await seedPurchaseForTest(product, subjectId, { confirmed: true, openedAt });

  const record = await fixturePurchaseStoreModule.getPurchaseStore().findBySubject(product, subjectId);
  expect(record, `${product} ${subjectId} 구매 기록`).not.toBeNull();
  expect(record?.paymentConfirmedAt, "결제 확인 시각").not.toBeNull();
  expect(record?.openedAt, "열람 시각").toEqual(openedAt);
}

/** 산 결과를 시드한다. `openedAt` 이 null 이면 열기 전이다. */
export function seedBoughtResult(resultId: string, openedAt: Date | null): Promise<void> {
  return seedConfirmedPurchase("luck-deep", resultId, openedAt);
}

/** 산 궁합을 시드한다. `openedAt` 이 null 이면 열기 전이다. */
export function seedOpenedMatch(matchId: string, openedAt: Date | null): Promise<void> {
  return seedConfirmedPurchase("match-deep", matchId, openedAt);
}
