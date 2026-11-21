// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}
/**
 * TC-age-limit-off-003 스위치 값만 14 로 두면 거절 동작과 안내 문구가 이 에픽 전과 글자까지 같고 영어판은 off 로 풀린다(TASK-1).
 *
 * 골든 `under-age-before.json` 은 원천 커밋에서 같은 제출 세계(`support/world.ts`)로 뽑았다. (1) 은 골든을 뽑을 때와 같은 차례로
 * 준비(어른 결과 하나, 그 결과가 만든 그룹 하나)한 뒤 같은 넷을 부르고 반환값을 JSON 으로 견준다.
 * 폼은 페이지 진입점(운영 개인 결과 입력 페이지)으로 그린다. 페이지가 `minAge` 를 넘기므로 폼 props 시그니처에 기대지 않는다.
 * 모듈 대체 없이 환경 값만 바꾼다(스위치 모듈 `age-gate-source`·`age-gate-config`·`check` 를 대체하지 않는다).
 * jsdom 에서는 `sqliteD1` 의 이관 폴더 풀기가 깨져 epic-20261104 `jsdom-sqlite.ts` 로 바꾼다.
 */

import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import BirthPage from "@/app/[locale]/birth/page";
import { withI18nProvider } from "@/components/open-step/refund-policy-page";
import { resultPageElement } from "@/components/result-layout/result-page-element";
import { isLocaleEnabled } from "@/i18n/config";
import { getMessages } from "@/i18n/messages";
import { ageOnKst } from "@/server/age-gate/age";
import { underAgeNoticeText, type UnderAgeMessages } from "@/server/age-gate/notice";
import { AGE_LIMIT_OFF_UX_KEYS } from "@/server/age-gate/ux-key";

import { describeError, settle } from "../open-to-unlock/support/assert-helpers";
import { renderStreamDocument } from "../epic-20261102/support/tc-helpers";
import { restoreEnv, stubGlobalLaunchEnv } from "../global-launch/support/switch";
import underAgeBefore from "./__golden__/under-age-before.json";
import { GOLDEN_SOURCE_COMMIT } from "./__golden__/golden-write";
import {
  AGES_AT_T0,
  BIRTHS,
  OTHER_FIELDS,
  T0,
  clearWorldCookies,
  createAdultResult,
  createGroupOf,
  hasReading,
  joinGroupAs,
  newWorld,
  rowCounts,
  submitInvitee,
  submitPersonal,
  type WorldLocale,
} from "./support/world";
import { fold } from "./support/text";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/i18n/config", async (importOriginal) => (await import("../global-launch/support/switch")).englishOnConfig(await importOriginal<object>()));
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
vi.mock("@/lib/__tests__/sqliteD1", async () => (await import("../../../test/acceptance/epic-20261104/support/jsdom-sqlite")).sqliteD1ModuleForJsdom);

vi.setConfig({ testTimeout: 180_000, hookTimeout: 120_000 });

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");

/** 이 에픽 전 main 의 만 14세 미만 거절 시험 파일이다. 원천은 `impl/TASK-0a.md` N절 확인 (바). */
const LEGACY_UNDER_AGE_TEST_FILES = ["apps/web/lib/__tests__/parse.test.ts"] as const;

type GoldenCall = { returned: unknown; before: unknown; after: unknown };
const GOLDEN_CALLS = underAgeBefore.calls as Record<"ko_personal" | "ko_invitee" | "ko_group_join" | "en_personal", GoldenCall>;

beforeEach(() => {
  vi.unstubAllEnvs();
  stubGlobalLaunchEnv();
  vi.stubEnv("OWNER_SECRET", "age-limit-off-tc003-secret");
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(T0());
  newWorld();
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  restoreEnv();
});

function plain(value: unknown): unknown {
  return JSON.parse(JSON.stringify(value)) as unknown;
}

/** 운영 개인 결과 입력 페이지를 브라우저처럼 그려 `B13k` 를 넣고 제출한 뒤 골든 선택자 요소를 읽는다(골든 추출과 같은 방식). */
async function submitRenderedForm(locale: WorldLocale): Promise<{ text: string | null; key: string | null; role: string | null }> {
  clearWorldCookies();
  const page = await BirthPage({ params: Promise.resolve({ locale }), searchParams: Promise.resolve({}) });
  const { container } = render(withI18nProvider(locale, page));
  const form = container.querySelector("form");
  expect(form, `${locale} 입력 페이지 form`).not.toBeNull();
  if (form === null) return { text: null, key: null, role: null };
  const values: Record<string, string> = { date: BIRTHS.B13k, time: OTHER_FIELDS.time, gender: OTHER_FIELDS.gender, nickname: OTHER_FIELDS.nickname };
  for (const [name, value] of Object.entries(values)) {
    for (const field of Array.from(form.querySelectorAll<HTMLInputElement>(`[name="${name}"]`))) {
      if (field.type === "radio") {
        if (field.value === value && !field.checked) fireEvent.click(field);
      } else fireEvent.change(field, { target: { value } });
    }
  }
  fireEvent.submit(form);
  const selector = underAgeBefore.notice.selector;
  await waitFor(() => expect(container.querySelector(selector), `${locale} 거절 안내 요소(${selector})`).not.toBeNull(), { timeout: 5000 });
  const element = container.querySelector(selector);
  const out = { text: fold(element?.textContent), key: element?.getAttribute("data-ux-key") ?? null, role: element?.getAttribute("role") ?? null };
  cleanup();
  return out;
}

function childVitestEnv(extra: Readonly<Record<string, string>>): NodeJS.ProcessEnv {
  const env: NodeJS.ProcessEnv = {};
  for (const [name, value] of Object.entries(process.env)) {
    // 일꾼 수 상한(VITEST_MAX_*·VITEST_MIN_*)은 넘긴다. 지우면 자식 vitest 가 코어 수만큼 일꾼을 띄운다.
    const workerLimit = /^VITEST_(MAX|MIN)_(WORKERS|FORKS|THREADS)$/.test(name);
    if ((!name.startsWith("VITEST") || workerLimit) && name !== "NODE_OPTIONS" && name !== "TEST") env[name] = value;
  }
  return { ...env, ...extra };
}

describe("TC-age-limit-off-003 스위치 14 되돌리기와 영어판 off", () => {
  it("TC-age-limit-off-003 두 언어판 스위치를 14 로 두면 거절 반환값·행 수·안내 문구가 골든과 같고 옛 거절 시험이 통과하며 영어판 off 면 만 10세가 결과가 된다", async () => {
    // 머리: 골든이 원천 커밋 판이고 바뀐 판에서 뽑히지 않았다.
    expect(underAgeBefore.source_commit, "under-age-before.json 의 source_commit").toBe(GOLDEN_SOURCE_COMMIT);
    expect(underAgeBefore.under_age_messages.ko.length, "골든 (가) ko underAge").toBeGreaterThan(0);
    expect(underAgeBefore.under_age_messages.en.length, "골든 (가) en underAge").toBeGreaterThan(0);
    for (const [name, call] of Object.entries(GOLDEN_CALLS)) {
      const returned = call.returned as Record<string, unknown>;
      expect("id" in returned || "resultId" in returned || returned.ok === true || returned.status === "joined", `골든 (나) ${name} 반환값에 결과 아이디가 없다`).toBe(false);
    }
    expect(LEGACY_UNDER_AGE_TEST_FILES.length, "LEGACY_UNDER_AGE_TEST_FILES").toBeGreaterThan(0);
    for (const file of LEGACY_UNDER_AGE_TEST_FILES) expect(existsSync(join(REPO_ROOT, file)), `${file} 이 있다`).toBe(true);
    expect(isLocaleEnabled("en"), "영어가 켜져 있어야 한다").toBe(true);
    for (const name of ["B13k", "B14", "B10"] as const) expect(ageOnKst(BIRTHS[name], T0()), `ageOnKst(${name})`).toBe(AGES_AT_T0[name]);

    // (1) 두 언어판 스위치 14.
    vi.stubEnv("AGE_GATE_KO", "14");
    vi.stubEnv("AGE_GATE_EN", "14");
    const inviterId = await createAdultResult();
    const groupId = await createGroupOf(inviterId);
    const observed: Record<string, GoldenCall> = {};
    const record = async (name: keyof typeof GOLDEN_CALLS, call: () => Promise<unknown>) => {
      const before = await rowCounts();
      const returned = plain(await call());
      observed[name] = { returned, before, after: await rowCounts() };
    };
    await record("ko_personal", () => submitPersonal("ko", BIRTHS.B13k));
    await record("ko_invitee", () => submitInvitee("ko", inviterId, BIRTHS.B13k));
    await record("ko_group_join", () => joinGroupAs({ groupId, creatorResultId: inviterId, birthDate: BIRTHS.B13k, requestId: "tc003-join" }));
    await record("en_personal", () => submitPersonal("en", BIRTHS.B13k));
    for (const name of Object.keys(GOLDEN_CALLS) as (keyof typeof GOLDEN_CALLS)[]) {
      expect(observed[name]?.returned, `${name} 반환값이 골든 (나) 와 같다`).toEqual(GOLDEN_CALLS[name].returned);
      expect(observed[name]?.after, `${name} 뒤 결과·궁합·그룹 참여 행 수가 늘지 않는다`).toEqual(observed[name]?.before);
    }

    for (const locale of ["ko", "en"] as const) {
      const beforeForm = await rowCounts();
      const shown = await submitRenderedForm(locale);
      expect(await rowCounts(), `${locale} 폼 제출 뒤 결과·궁합·그룹 참여 행 수가 늘지 않는다`).toEqual(beforeForm);
      expect(shown.text, `${locale} 폼 안내 텍스트가 골든 (다) 와 같다`).toBe(underAgeBefore.notice.text[locale]);
      expect(shown.key, `${locale} 그 요소가 01.under_age_notice 요소다`).toBe(AGE_LIMIT_OFF_UX_KEYS.underAgeNotice);
    }
    for (const locale of ["ko", "en"] as const) {
      const messages = getMessages(locale).ui.errors as unknown as UnderAgeMessages;
      expect(underAgeNoticeText(14, messages), `underAgeNoticeText(14, ${locale})`).toBe(underAgeBefore.under_age_messages[locale]);
    }
    const b14 = await submitPersonal("ko", BIRTHS.B14);
    expect(b14.ok, "스위치 14 에서 ko B14 는 결과가 된다").toBe(true);

    // (2) 옛 거절 시험을 같은 스위치 값으로 자식 vitest 에서 돌린다.
    const dir = mkdtempSync(join(tmpdir(), "age-limit-off-tc003-"));
    const reportPath = join(dir, "report.json");
    let exitCode = 0;
    try {
      try {
        execFileSync(process.execPath, [join(REPO_ROOT, "node_modules/vitest/vitest.mjs"), "run", ...LEGACY_UNDER_AGE_TEST_FILES, "--reporter=json", `--outputFile=${reportPath}`], {
          cwd: REPO_ROOT,
          stdio: "pipe",
          timeout: 120_000,
          env: childVitestEnv({ AGE_GATE_KO: "14", AGE_GATE_EN: "14" }),
        });
      } catch (error) {
        exitCode = (error as { status?: number }).status ?? -1;
      }
      const report = existsSync(reportPath) ? (JSON.parse(readFileSync(reportPath, "utf8")) as { numTotalTests: number; numFailedTests: number }) : null;
      expect({ exitCode, ran: (report?.numTotalTests ?? 0) > 0, failed: report?.numFailedTests ?? -1 }, "옛 거절 시험 자식 실행").toEqual({ exitCode: 0, ran: true, failed: 0 });
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }

    // (3) 모듈을 다시 불러오지 않고 환경 값만 바꾼다: ko 비움, en off.
    vi.stubEnv("AGE_GATE_KO", "");
    vi.stubEnv("AGE_GATE_EN", "off");
    const unlocked = await submitPersonal("en", BIRTHS.B10);
    expect(unlocked.ok, "en off 에서 B10 은 결과가 된다").toBe(true);
    const rid = unlocked.ok ? unlocked.id : "";
    expect(await hasReading(rid), "B10 결과 행").toBe(true);
    const page = await settle(() => renderStreamDocument(resultPageElement("en", rid)));
    expect(page.ok ? "ok" : describeError(page.error), "B10 결과 화면 렌더").toBe("ok");
    if (page.ok) {
      expect(fold(page.value.document.querySelector("main")?.textContent).length, "B10 결과 화면 본문").toBeGreaterThan(0);
      page.value.close();
    }

    // 대조: en 을 14 로 다시 두면 같은 프로세스에서 B10 이 결과가 되지 않는다.
    vi.stubEnv("AGE_GATE_EN", "14");
    const beforeControl = await rowCounts();
    const control = await submitPersonal("en", BIRTHS.B10);
    expect({ ok: control.ok, readings: (await rowCounts()).readings - beforeControl.readings }, "en 14 대조").toEqual({ ok: false, readings: 0 });
  });
});
