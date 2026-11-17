// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}
/**
 * `under-age-before.json` 을 뽑는다(테스트 계획 1절 「골든 파일」, TC-age-limit-off-003 이 읽는다).
 * 원천 커밋에서만 돈다. 이 에픽의 새 심볼은 import 하지 않는다. 일반 시험 실행에는 잡히지 않고 `vitest.extract.config.ts` 로만 돈다.
 *
 * (가) 로케일 ko·en 의 `ui.errors.underAge` 값.
 * (나) T0 에 `B13k` 로 세 제출 경로를 ko 로, 개인 경로를 en 으로 부른 반환값 전체와 호출 전후 결과·궁합·그룹 참여 행 수.
 *      개인 경로 반환값은 `submitBirthForm` 이 실패하면 던지므로 그 안에서 부르는 `submitReading` 의 반환값이다.
 * (다) 거절 안내 요소의 선택자와 개인 경로 ko·en 거절 뒤 렌더한 그 요소의 텍스트.
 *      원천 커밋에는 안내 요소를 찾는 인수 시험이 없고(TASK-0a 확인 (바)) 개인 결과 폼의 오류 요소는 `p#birth-error` 다(확인 (라)).
 *      그래서 선택자는 `#birth-error` 다(`context/TASK-0d.md` 1절 S4a 주). 폼은 운영 페이지 그대로 브라우저처럼 그려 칸을 채우고 제출한다.
 */

import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import BirthPage from "@/app/[locale]/birth/page";
import { withI18nProvider } from "@/components/open-step/refund-policy-page";
import { getMessages } from "@/i18n/messages";

import { restoreEnv, stubGlobalLaunchEnv } from "../../global-launch/support/switch";
import {
  BIRTHS,
  OTHER_FIELDS,
  T0,
  createAdultResult,
  createGroupOf,
  joinGroupAs,
  newWorld,
  rowCounts,
  submitInvitee,
  submitPersonal,
  type WorldLocale,
} from "../support/world";
import { writeGolden } from "./golden-write";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/i18n/config", async (importOriginal) => (await import("../../global-launch/support/switch")).englishOnConfig(await importOriginal<object>()));
vi.mock("@/node_modules/next/headers.js", async () => (await import("../support/world-db")).worldHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../../open-to-unlock/support/page-env")).navigationHooks,
}));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../../open-to-unlock/support/page-env")).nextCacheModule);
vi.mock("@/lib/db", async (importOriginal) => ({ ...(await importOriginal<object>()), ...(await import("../support/world-db")).worldDbModule }));
vi.mock("@/lib/__tests__/sqliteD1", async () => (await import("../../../../test/acceptance/epic-20261104/support/jsdom-sqlite")).sqliteD1ModuleForJsdom);

vi.setConfig({ testTimeout: 120_000 });

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  restoreEnv();
});

const SELECTOR = "#birth-error";

function fold(text: string | null | undefined): string {
  return (text ?? "").replace(/\s+/g, " ").trim();
}

/** 운영 개인 결과 입력 페이지를 브라우저처럼 그려 `B13k` 를 넣고 제출한 뒤 선택자 요소의 텍스트를 읽는다. */
async function renderedNotice(locale: WorldLocale): Promise<string | null> {
  const page = await BirthPage({ params: Promise.resolve({ locale }), searchParams: Promise.resolve({}) });
  const { container } = render(withI18nProvider(locale, page));
  const form = container.querySelector("form");
  if (form === null) throw new Error("입력 페이지에 form 이 없다");
  const values: Record<string, string> = { date: BIRTHS.B13k, time: OTHER_FIELDS.time, gender: OTHER_FIELDS.gender, nickname: OTHER_FIELDS.nickname };
  for (const [name, value] of Object.entries(values)) {
    for (const field of Array.from(form.querySelectorAll<HTMLInputElement>(`[name="${name}"]`))) {
      if (field.type === "radio") {
        if (field.value === value && !field.checked) fireEvent.click(field);
      } else fireEvent.change(field, { target: { value } });
    }
  }
  fireEvent.submit(form);
  await waitFor(() => expect(container.querySelector(SELECTOR)).not.toBeNull(), { timeout: 5000 });
  const text = fold(container.querySelector(SELECTOR)?.textContent);
  cleanup();
  return text;
}

function plain(value: unknown): unknown {
  return JSON.parse(JSON.stringify(value)) as unknown;
}

describe("under-age-before 골든", () => {
  it("under-age-before.json", async () => {
    stubGlobalLaunchEnv();
    vi.stubEnv("OWNER_SECRET", "age-limit-off-extract-secret");
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(T0());
    newWorld();

    const inviterId = await createAdultResult();
    const groupId = await createGroupOf(inviterId);

    const calls: Record<string, unknown> = {};
    const record = async (name: string, call: () => Promise<unknown>) => {
      const before = await rowCounts();
      const returned = plain(await call());
      const after = await rowCounts();
      calls[name] = { returned, before, after };
    };
    await record("ko_personal", () => submitPersonal("ko", BIRTHS.B13k));
    await record("ko_invitee", () => submitInvitee("ko", inviterId, BIRTHS.B13k));
    await record("ko_group_join", () => joinGroupAs({ groupId, creatorResultId: inviterId, birthDate: BIRTHS.B13k, requestId: "golden-join" }));
    await record("en_personal", () => submitPersonal("en", BIRTHS.B13k));

    const notice = { ko: await renderedNotice("ko"), en: await renderedNotice("en") };

    writeGolden("under-age-before.json", {
      selector_basis:
        "원천 커밋에 안내 요소를 찾는 인수 시험이 없다. 개인 결과 폼의 오류 요소가 p#birth-error 하나이고 원천 커밋의 연기 시험은 underAge 글로 찾는다(TASK-0a 확인 (라)·(마)·(바))",
      fixture: { at: "2026-11-20T12:00:00+09:00", birthDate: BIRTHS.B13k, other_fields: OTHER_FIELDS },
      under_age_messages: { ko: getMessages("ko").ui.errors.underAge, en: getMessages("en").ui.errors.underAge },
      calls,
      notice: { selector: SELECTOR, text: notice },
    });
  });
});
