// @vitest-environment node
/**
 * TC-age-limit-off-001 한국어판에서 만 0세·13세·14세 생년월일이 모두 결과가 되고 입력·결과 화면에 나이 제한 글이 없다(TASK-1).
 *
 * 머리 단언은 TASK-0a 가 채운 `ageOnKst`·`AGE_GATE_CHECKPOINTS`·`AGE_LIMIT_OFF_UX_KEYS` 만 견준다.
 * 스위치 값은 두지 않는다(`vi.unstubAllEnvs()` 뒤 `AGE_GATE_KO`·`AGE_GATE_EN` 이 없다). 스위치 모듈은 대체하지 않는다.
 * 세 제출 경로는 `support/world.ts` 가 운영 서버 함수(`submitReading`·`submitMatch`·`joinGroup`)를 그대로 부른다.
 * 그룹 참여 결과 확인: 테스트 계획은 「그룹 페이지에 그 참여자가 보인다」 이고 여기서는 그 페이지가 읽는 그룹 저장소의 멤버 목록으로 본다.
 * 제출이 던지거나 거절하면 assertion 으로 끝나게 반환값을 견준다.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import GroupJoinPage from "@/app/[locale]/group/[id]/join/page";
import InvitePage from "@/app/[locale]/invite/[id]/page";
import MatchPage from "@/app/[locale]/match/[id]/page";
import { withI18nProvider } from "@/components/open-step/refund-policy-page";
import { resultPageElement } from "@/components/result-layout/result-page-element";
import { birthPageElement } from "@/components/start-intent/birth-flow";
import { getMessages } from "@/i18n/messages";
import { ageOnKst, birthDateInputBounds } from "@/server/age-gate/age";
import { AGE_GATE_CHECKPOINTS } from "@/server/age-gate/check";
import { AGE_LIMIT_OFF_UX_KEYS } from "@/server/age-gate/ux-key";

import { describeError, settle } from "../open-to-unlock/support/assert-helpers";
import { renderStreamDocument, type StreamDocument } from "../epic-20261102/support/tc-helpers";
import {
  AGES_AT_T0,
  BIRTHS,
  T0,
  clearWorldCookies,
  createAdultResult,
  createGroupOf,
  groupMemberIds,
  hasReading,
  joinGroupAs,
  newWorld,
  rowCounts,
  submitInvitee,
  submitPersonal,
  type BirthName,
} from "./support/world";
import { byKey, fold, occurrences } from "./support/text";

// 무료 열기(ADR-0069 2.8)를 끈 갈래로 범위를 줄인다. 켠 갈래는 epic-20261220 TC-019·020 이 본다.
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));
vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/server/fortune-calendar/release", async (importOriginal) =>
  (await import("../epic-20261102/support/context-parts")).groupReleasedModuleOf(await importOriginal<object>()),
);
vi.mock("@/node_modules/next/headers.js", async () => (await import("./support/world-db")).worldHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../open-to-unlock/support/page-env")).navigationHooks,
}));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../open-to-unlock/support/page-env")).nextCacheModule);
vi.mock("@/node_modules/next/og.js", async () => (await import("../open-to-unlock/support/page-env")).nextOgModule);
vi.mock("@/node_modules/next/server.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../global-launch/support/render")).nextServerConnection,
}));
vi.mock("@/lib/db", async (importOriginal) => ({ ...(await importOriginal<object>()), ...(await import("./support/world-db")).worldDbModule }));
vi.mock("@/server/purchases/purchase-store", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("./support/world-db")).worldPurchaseStoreModule,
}));
vi.mock("@/app/actions", () => ({
  confirmPayment: async () => undefined,
  unlockReport: async () => undefined,
  createReading: async () => undefined,
  pickGender: async () => undefined,
  deleteMyMatch: async () => undefined,
  deleteMyReading: async () => undefined,
  createMatch: async () => undefined,
}));

vi.setConfig({ testTimeout: 120_000, hookTimeout: 120_000 });

/** 테스트 안 상수다(테스트 계획 TC-001 전제). */
const KO_AGE_LIMIT_PHRASES = ["14세", "만14", "만 14"] as const;
const KO_GUARDIAN_PHRASE = "법정대리인";
const BIRTH_FIELD_KEY = "ux.epic_20261104.02.birth_field";

const opened: StreamDocument[] = [];

beforeEach(() => {
  vi.unstubAllEnvs();
  vi.stubEnv("OWNER_SECRET", "age-limit-off-tc001-secret");
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(T0());
  newWorld();
});
afterEach(() => {
  for (const doc of opened.splice(0)) doc.close();
  vi.useRealTimers();
  vi.unstubAllEnvs();
});

async function renderDoc(what: string, make: () => Promise<import("react").JSX.Element>): Promise<{ document: Document; mainText: string }> {
  const rendered = await settle(() => renderStreamDocument(make()));
  expect(rendered.ok ? "ok" : describeError(rendered.error), `${what} 렌더가 던지지 않는다`).toBe("ok");
  if (!rendered.ok) throw rendered.error;
  opened.push(rendered.value);
  const main = rendered.value.document.querySelector("main");
  return { document: rendered.value.document, mainText: fold(main?.textContent) };
}

/** 나이 제한 글 흔적이다. 안내 요소 수, 나이 낱말 등장 수, ko `underAge` 등장 수, (입력 화면이면) 법정대리인 등장 수. */
function ageTraces(page: { document: Document; mainText: string }, inputPage: boolean): Record<string, number> {
  const underAge = getMessages("ko").ui.errors.underAge;
  const traces: Record<string, number> = {
    notice: byKey(page.document, AGE_LIMIT_OFF_UX_KEYS.underAgeNotice).length,
    underAge: occurrences(page.mainText, underAge),
  };
  for (const phrase of KO_AGE_LIMIT_PHRASES) traces[phrase] = occurrences(page.mainText, phrase);
  if (inputPage) traces[KO_GUARDIAN_PHRASE] = occurrences(page.mainText, KO_GUARDIAN_PHRASE);
  return traces;
}

function zeros(traces: Record<string, number>): Record<string, number> {
  return Object.fromEntries(Object.keys(traces).map((key) => [key, 0]));
}

describe("TC-age-limit-off-001 한국어판 나이 제한 없음", () => {
  it("TC-age-limit-off-001 만 0세·13세·14세·시험일 생년월일이 세 경로 모두 결과가 되고 입력·결과 화면에 나이 제한 글이 없다", async () => {
    expect(process.env.AGE_GATE_KO, "AGE_GATE_KO 를 두지 않는다").toBeUndefined();
    expect(process.env.AGE_GATE_EN, "AGE_GATE_EN 을 두지 않는다").toBeUndefined();
    for (const name of ["B0", "B13k", "B14", "BT", "B30"] as const satisfies readonly BirthName[]) {
      expect(ageOnKst(BIRTHS[name], T0()), `ageOnKst(${name})`).toBe(AGES_AT_T0[name]);
    }
    expect(AGE_GATE_CHECKPOINTS.length, "AGE_GATE_CHECKPOINTS 항목 수").toBeGreaterThanOrEqual(3);
    expect(AGE_LIMIT_OFF_UX_KEYS.underAgeNotice).toBe("ux.age_limit_off.01.under_age_notice");

    const inviterId = await createAdultResult();
    const groupId = await createGroupOf(inviterId);

    // (1) 개인 경로 넷.
    const start = await rowCounts();
    const submitted: { name: BirthName; ok: boolean; id: string | null }[] = [];
    for (const name of ["B0", "B13k", "B14", "BT"] as const) {
      const result = await submitPersonal("ko", BIRTHS[name]);
      submitted.push({ name, ok: result.ok, id: result.ok ? result.id : null });
    }
    expect(submitted.map(({ name, ok }) => ({ name, ok })), "개인 경로 네 제출").toEqual(["B0", "B13k", "B14", "BT"].map((name) => ({ name, ok: true })));
    expect((await rowCounts()).readings - start.readings, "결과 표 증가").toBe(4);
    const resultPages = [];
    for (const { name, id } of submitted) {
      const rid = id ?? "";
      expect(await hasReading(rid), `${name} 결과 행`).toBe(true);
      const page = await renderDoc(`${name} 결과 화면`, () => resultPageElement("ko", rid));
      expect(page.mainText.length, `${name} 결과 화면 본문`).toBeGreaterThan(0);
      resultPages.push({ name, page });
    }

    // (2) 궁합 초대 상대.
    const beforeMatch = await rowCounts();
    const match = await submitInvitee("ko", inviterId, BIRTHS.B13k);
    expect(match.ok, "궁합 초대 상대 제출(B13k)").toBe(true);
    expect((await rowCounts()).matches - beforeMatch.matches, "궁합 표 증가").toBe(1);
    const matchId = match.ok ? match.id : "";
    await renderDoc("궁합 화면", async () => withI18nProvider("ko", await MatchPage({ params: Promise.resolve({ locale: "ko", id: matchId }) })));

    // (3) 그룹 참여.
    const beforeJoin = await rowCounts();
    const joined = await joinGroupAs({ groupId, creatorResultId: inviterId, birthDate: BIRTHS.B13k, requestId: "tc001-join" });
    expect(joined.status, "그룹 참여(B13k)").toBe("joined");
    expect((await rowCounts()).groupMembers - beforeJoin.groupMembers, "그룹 참여 행 증가").toBe(1);
    if (joined.status === "joined") expect(await groupMemberIds(groupId), "그룹 멤버 목록").toContain(joined.resultId);

    // (4) 입력 화면 셋과 결과 화면 넷에 나이 제한 글이 없다. 입력 화면은 처음 온 브라우저(소유 쿠키 없음)로 연다.
    clearWorldCookies();
    const inputPages = [
      { name: "개인 결과 입력", page: await renderDoc("개인 결과 입력", () => birthPageElement("ko")) },
      { name: "궁합 초대 상대 입력", page: await renderDoc("궁합 초대 상대 입력", async () => withI18nProvider("ko", await InvitePage({ params: Promise.resolve({ locale: "ko", id: inviterId }) }))) },
      { name: "그룹 참여 입력", page: await renderDoc("그룹 참여 입력", async () => withI18nProvider("ko", await GroupJoinPage({ params: Promise.resolve({ locale: "ko", id: groupId }) }))) },
    ];
    for (const { name, page } of inputPages) {
      const traces = ageTraces(page, true);
      expect(traces, `${name} 화면의 나이 제한 글`).toEqual(zeros(traces));
    }
    for (const { name, page } of resultPages) {
      const traces = ageTraces(page, false);
      expect(traces, `${name} 결과 화면의 나이 제한 글`).toEqual(zeros(traces));
    }

    // (5) 날짜 고르기 범위.
    expect(birthDateInputBounds(null, "2026-11-20").max, "birthDateInputBounds(null, 시험일).max").toBe("2026-11-20");
    // 생년월일 칸이 날짜 입력일 때만 본다. 지금 칸은 숫자 글 칸(type="text")이라 이 분기는 닫히고 위 줄이 근거다(TC 원문의 조건부).
    const field = byKey(inputPages[0]?.page.document as Document, BIRTH_FIELD_KEY)[0];
    if (field !== undefined && field.getAttribute("type") === "date") {
      const max = field.getAttribute("max");
      expect(max === null || max >= "2026-11-20", `생년월일 칸 max(${String(max)})`).toBe(true);
    }
  });
});
