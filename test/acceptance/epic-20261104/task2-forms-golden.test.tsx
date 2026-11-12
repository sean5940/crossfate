// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 생년월일 폼과 초대 폼이 바꾸기 전과 같은 칸 이름을 보내고 같은 오류를 보이는지 골든으로 견준다.
 * 골든은 바꾸기 전 커밋에서 뽑은 `form-fields.json`·`form-errors.json` 이다.
 *
 * 이 파일은 새 Key 와 새 export 가 없어도 선다. 폼은 Key 가 있으면 Key 로, 없으면 문서의 첫 `form` 으로 찾고
 * 제출 버튼은 Key 가 있으면 Key 로, 없으면 폼 안 `button[type=submit]` 으로 찾는다.
 * 생년월일 폼은 처음 그린 상태에 출생지 숨은 칸이 없어 입력값에서 출생지를 뺀다.
 * 화면은 정적 마크업으로 그려 문서로 읽는다(브라우저에서 상태를 갖고 그리지 않는다).
 */

import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { AppLocale } from "@/i18n/config";

import { found } from "../../../integration_test/acceptance/open-to-unlock/support/assert-helpers";
import { resetEpicContext, useCreatorBrowser, useOtherBrowser } from "../../../integration_test/acceptance/epic-20261104/support/context";

import { describeDisplay, findDisplayElements, type DisplayDescription } from "./__golden__/display-probe";
import { readGolden } from "./__golden__/read-golden";
import { P1, P1_VALUES, P2_INVITE_VALUES, byKey, createResult, epicKey, renderToHtml, resetFixtureWorld, type EpicKeyName } from "./support/shared";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/i18n/config", async (o) => (await import("../../../integration_test/acceptance/epic-20261104/support/context")).englishConfigModule(await o<typeof import("@/i18n/config")>()));
vi.mock("@/server/result-view/request-cookie", async () => (await import("../../../integration_test/acceptance/epic-20261104/support/context")).requestCookieModule);
vi.mock("@/server/paid-sale/paid-sale-gate", async (o) => (await import("../../../integration_test/acceptance/epic-20261104/support/context")).paidSaleGateModuleOf(await o<object>()));
vi.mock("@/lib/db", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureDbModule);
vi.mock("@/server/purchases/purchase-store", async (o) => ({ ...(await o<object>()), ...(await import("@/test-support/epic-20261104/fixtures")).fixturePurchaseStoreModule }));
vi.mock("@/node_modules/next/headers.js", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (o) => ({ ...(await o<object>()), ...(await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).navigationHooks }));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextCacheModule);
vi.mock("@/lib/__tests__/sqliteD1", async () => (await import("./support/jsdom-sqlite")).sqliteD1ModuleForJsdom);
vi.setConfig({ testTimeout: 60_000 });

afterAll(() => {
  vi.doUnmock("@/i18n/config");
  vi.resetModules();
});

beforeEach(async () => {
  await resetFixtureWorld();
});

afterEach(() => {
  resetEpicContext();
  document.body.innerHTML = "";
});

interface FieldGolden {
  form_fields: string[];
  server_fields: string[];
}

interface FormFieldsGolden {
  forms: { birth: FieldGolden; invite_guest: FieldGolden; invite_owner: FieldGolden };
}

interface ErrorCaseGolden {
  ok: false;
  errors: { slot: string; kind: string; message_key: string }[];
  created: number;
  view_error_display: DisplayDescription | null;
}

interface FormErrorsGolden {
  birth: { invalid_date: ErrorCaseGolden; store_fail: ErrorCaseGolden };
  invite_guest: { invalid_date: ErrorCaseGolden; store_fail: ErrorCaseGolden };
}

/** 생년월일 폼에 넣는 값이다. 출생지 숨은 칸은 도시를 고른 뒤에야 폼에 생겨서 뺀다. */
const { placeName: _placeName, ...BIRTH_VALUES } = P1_VALUES;
const INVALID_DATE = "1990-02-30";

function entry() {
  return import("@/test-support/epic-20261104");
}

type FormKind = "birth" | "invite_guest" | "invite_owner";

const FORMS: readonly { kind: FormKind; label: string; formKey: EpicKeyName; submitKey: EpicKeyName }[] = [
  { kind: "birth", label: "생년월일 폼", formKey: "02.birth_form", submitKey: "02.submit_button" },
  { kind: "invite_guest", label: "받은 사람 초대 폼", formKey: "06.invite_form", submitKey: "06.submit_button" },
  { kind: "invite_owner", label: "만든 사람 초대 폼", formKey: "06.invite_form", submitKey: "06.submit_button" },
];

/** 이 폼을 그릴 문맥(초대, 브라우저)을 만들고 제출 도우미 두 개를 낸다. */
async function formWorld(kind: FormKind) {
  const { birthPageElement, invitePageElement, seedInviteForTest, submitBirthFormForTest, submitInviteFormForTest } = await entry();
  if (kind === "birth") {
    return {
      values: BIRTH_VALUES,
      page: () => birthPageElement("ko"),
      submit: (values: Record<string, string>, store: "ok" | "fail") => submitBirthFormForTest({ locale: "ko", values, store }),
    };
  }
  const { resultId } = await createResult(P1);
  const { inviteId } = await seedInviteForTest("ko", resultId);
  const creatorResultIds = kind === "invite_owner" ? [resultId] : undefined;
  if (kind === "invite_owner") useCreatorBrowser(resultId);
  else useOtherBrowser(resultId, "none");
  return {
    values: P2_INVITE_VALUES,
    page: () => invitePageElement("ko", inviteId, creatorResultIds === undefined ? undefined : { creatorResultIds }),
    submit: (values: Record<string, string>, store: "ok" | "fail") =>
      submitInviteFormForTest({ locale: "ko" as AppLocale, inviteId, values, store, creatorResultIds }),
  };
}

function documentOf(element: Parameters<typeof renderToHtml>[0]): Document {
  return new DOMParser().parseFromString(`<!doctype html><body>${renderToHtml(element)}</body>`, "text/html");
}

/** 폼을 Key 로 찾고 없으면 문서의 첫 `form` 으로 찾는다. */
function formIn(doc: Document, key: EpicKeyName): HTMLFormElement {
  return found(byKey(doc, epicKey(key)) ?? doc.querySelector("form"), `${key} 또는 첫 form`) as HTMLFormElement;
}

/** 제출 버튼을 Key 로 찾고 없으면 폼 안 `button[type=submit]` 으로 찾는다. */
function submitButtonIn(doc: Document, key: EpicKeyName): HTMLButtonElement {
  const form = formIn(doc, key.startsWith("02.") ? "02.birth_form" : "06.invite_form");
  return found(byKey(doc, epicKey(key)) ?? form.querySelector('button[type="submit"]'), `${key} 또는 button[type=submit]`) as HTMLButtonElement;
}

/**
 * 폼 안의 오류·상태 표시를 서술한다. 없으면 null 이다. 폼 밖 알림 영역은 제출 결과가 아니라서 보지 않는다.
 * 골든을 뽑을 때와 같은 방식이다.
 */
function displayIn(doc: Document): DisplayDescription | null {
  const scope: ParentNode = doc.querySelector("form") ?? doc;
  const elements = new Set<Element>([...findDisplayElements(scope), ...Array.from(scope.querySelectorAll("#birth-error"))]);
  expect(elements.size, "폼 안 표시 요소 수").toBeLessThanOrEqual(1);
  const [only] = elements;
  return only === undefined ? null : describeDisplay(only);
}

const sorted = (names: readonly string[]): string[] => [...names].sort();

describe("폼이 보내는 칸 이름", () => {
  it("TC-epic-20261104-026 골든 경로 상수의 끝 이름이 폼 칸 골든 파일 이름과 같다", async () => {
    const { FORM_FIELD_BASELINE_PATH } = await entry();

    expect(FORM_FIELD_BASELINE_PATH.split("/").pop()).toBe("form-fields.json");
  });

  for (const { kind, label, formKey } of FORMS) {
    it(`TC-epic-20261104-026 ${label}이 제출 대상으로 삼는 칸 이름 집합이 골든과 같다`, async () => {
      const { formFieldNames } = await entry();
      const world = await formWorld(kind);

      const form = formIn(documentOf(await world.page()), formKey);

      expect(sorted(formFieldNames(form))).toEqual(readGolden<FormFieldsGolden>("form-fields").forms[kind].form_fields);
    });

    it(`TC-epic-20261104-026 ${label}에 같은 값을 넣어 제출하면 서버가 받은 칸 이름 집합이 골든과 같고 제출이 성공한다`, async () => {
      const world = await formWorld(kind);

      const observed = await world.submit(world.values, "ok");

      expect(sorted(observed.serverFieldNames)).toEqual(readGolden<FormFieldsGolden>("form-fields").forms[kind].server_fields);
      expect(observed.outcome.ok).toBe(true);
    });
  }
});

describe("제출 실패 뒤 오류 표시", () => {
  const errorForms = FORMS.filter((form): form is typeof form & { kind: "birth" | "invite_guest" } => form.kind !== "invite_owner");

  for (const { kind, label, submitKey } of errorForms) {
    const goldenOf = (): FormErrorsGolden["birth"] => readGolden<FormErrorsGolden>("form-errors")[kind];

    /** 실패한 제출의 관측 값을 골든의 같은 칸과 같은 모양으로 옮긴다. */
    const shape = (observed: Awaited<ReturnType<Awaited<ReturnType<typeof formWorld>>["submit"]>>) => ({
      ok: observed.outcome.ok,
      errors: observed.outcome.ok ? [] : observed.outcome.errors.map((error) => ({ slot: error.slot, kind: error.kind, message_key: error.messageKey })),
      created: observed.created,
      view_error_display: displayIn(documentOf(observed.view)),
    });

    it(`TC-epic-20261104-027 ${label}에 잘못된 날짜를 제출하면 바꾸기 전과 같은 오류가 보이고 아무것도 만들어지지 않으며 제출 버튼이 비활성이 아니다`, async () => {
      const world = await formWorld(kind);

      const observed = await world.submit({ ...world.values, date: INVALID_DATE }, "ok");

      const { ok, errors, created, view_error_display } = goldenOf().invalid_date;
      expect(shape(observed)).toEqual({ ok, errors, created, view_error_display });
      expect(submitButtonIn(documentOf(observed.view), submitKey).disabled).toBe(false);
    });

    it(`TC-epic-20261104-027 ${label}에 저장소 쓰기가 실패하는 채로 제출하면 바꾸기 전과 같은 오류가 보이고 아무것도 만들어지지 않으며 제출 버튼이 비활성이 아니다`, async () => {
      const world = await formWorld(kind);

      const observed = await world.submit(world.values, "fail");

      const { ok, errors, created, view_error_display } = goldenOf().store_fail;
      expect(shape(observed)).toEqual({ ok, errors, created, view_error_display });
      expect(submitButtonIn(documentOf(observed.view), submitKey).disabled).toBe(false);
    });

    it(`TC-epic-20261104-027 ${label}이 저장소 오류로 실패한 뒤 같은 값을 다시 제출하면 성공하고 하나가 만들어지며 ${kind === "birth" ? "결과" : "궁합"} 주소로 간다`, async () => {
      const world = await formWorld(kind);
      await world.submit(world.values, "fail");

      const observed = await world.submit(world.values, "ok");

      expect(observed.outcome.ok).toBe(true);
      expect(observed.created).toBe(1);
      expect(observed.outcome.ok ? observed.outcome.path : "").toContain(kind === "birth" ? "/result/" : "/match/");
    });
  }
});
