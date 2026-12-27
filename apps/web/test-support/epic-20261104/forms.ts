// 시험 도움 모듈이라 운영 코드가 import 하지 않는다.
// 부르는 시험이 server-only·next/headers·next/navigation 과 `@/lib/db`(fixtures.ts 의 대역 값)를 vi.mock 으로 바꾼다.
// 폼은 jsdom 창을 따로 만들어 그린다. jsdom 환경에서는 sqliteD1 의 이관 폴더 주소 풀기가 깨져 시험이 node 환경에서 돈다.
import { createRequire } from "node:module";

import type { JSX } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { vi } from "vitest";

import BirthPage from "@/app/[locale]/birth/page";
import InvitePage from "@/app/[locale]/invite/[id]/page";
import { withI18nProvider } from "@/components/open-step/refund-policy-page";
import type { AppLocale } from "@/i18n/config";
import { getMessages } from "@/i18n/messages";
import { submitMatch, submitReading, type SubmitResult } from "@/lib/birth-submit";
import * as storeModule from "@/lib/store";
import { creatorCookieHeader } from "@/server/result-view/creator-check";

import { fixtureDb, setFixtureCookieHeader } from "./fixtures";

/** 바꾸기 전 커밋에서 뽑은 생년월일·초대 폼 제출 칸 이름 목록(JSON)이다. 파일은 기준값을 뽑는 task 가 만든다. */
export const FORM_FIELD_BASELINE_PATH = "test/acceptance/epic-20261104/__golden__/form-fields.json";

export type FormStoreMode = "ok" | "fail";

export interface FormSubmitError {
  slot: string;
  kind: "validation" | "store";
  messageKey: string;
}

export interface FormSubmitObservation {
  serverFieldNames: readonly string[];
  outcome: { ok: true; path: string } | { ok: false; errors: readonly FormSubmitError[] };
  created: number;
  view: JSX.Element;
}

export async function birthPageElement(locale: AppLocale, opts?: { start?: string }): Promise<JSX.Element> {
  const page = await BirthPage({
    params: Promise.resolve({ locale }),
    searchParams: Promise.resolve(opts?.start === undefined ? {} : { start: opts.start }),
  });
  return withI18nProvider(locale, page);
}

/** creatorResultIds 의 소유 쿠키를 요청 쿠키로 둔다. 비우면 쿠키 없는 요청이다. */
export async function invitePageElement(
  locale: AppLocale,
  inviteId: string,
  opts?: { creatorResultIds?: readonly string[] },
): Promise<JSX.Element> {
  setFixtureCookieHeader(await creatorCookieHeader(opts?.creatorResultIds ?? []));
  const page = await InvitePage({ params: Promise.resolve({ locale, id: inviteId }) });
  return withI18nProvider(locale, page);
}

/** 제출 버튼을 뺀 input·select·textarea 의 name 을 문서 순서대로 한 번씩 낸다. 비활성·미체크 칸도 든다. */
export function formFieldNames(form: HTMLFormElement): readonly string[] {
  const names: string[] = [];
  for (const element of Array.from(form.elements)) {
    const tag = element.tagName.toLowerCase();
    if (tag !== "input" && tag !== "select" && tag !== "textarea") continue;
    const input = element as HTMLInputElement;
    if (input.type === "submit" || input.name === "" || names.includes(input.name)) continue;
    names.push(input.name);
  }
  return names;
}

// jsdom 은 타입 패키지가 없어 쓰는 모양만 적는다(sqliteD1.ts 의 node:sqlite 와 같은 방식).
interface DomWindow {
  document: Document;
  FormData: new (form: HTMLFormElement) => FormData;
}

function renderInDom(element: JSX.Element): { form: HTMLFormElement; window: DomWindow } {
  const { JSDOM } = createRequire(import.meta.url)("jsdom") as { JSDOM: new (html: string) => { window: DomWindow } };
  const { window } = new JSDOM(renderToStaticMarkup(element));
  const form = window.document.querySelector("form");
  if (form === null) throw new Error("렌더한 페이지에 form 이 없습니다");
  return { form, window };
}

/** 라디오는 값이 같은 것을 고르고 체크 상자는 "on" 일 때만 체크한다. 폼에 없는 칸 이름이면 실패한다. */
function fillForm(form: HTMLFormElement, values: Readonly<Record<string, string>>): void {
  for (const [name, value] of Object.entries(values)) {
    const fields = Array.from(form.querySelectorAll<HTMLInputElement>(`[name="${name}"]`));
    if (fields.length === 0) throw new Error(`폼에 없는 칸입니다: ${name}`);
    for (const field of fields) {
      if (field.type === "radio") field.checked = field.value === value;
      else if (field.type === "checkbox") field.checked = value === "on";
      else field.value = value;
    }
  }
}

async function countRows(table: "readings" | "matches"): Promise<number> {
  const row = await fixtureDb().prepare(`select count(*) as n from ${table}`).first<{ n: number }>();
  return row?.n ?? 0;
}

function errorsOf(locale: AppLocale, result: Extract<SubmitResult, { ok: false }>): FormSubmitError[] {
  const key = Object.entries(getMessages(locale).ui.errors).find(([, text]) => text === result.error)?.[0];
  return [{ slot: result.errorField ?? "form", kind: "validation", messageKey: key === undefined ? "" : `ui.errors.${key}` }];
}

/**
 * 렌더한 폼의 FormData 로 운영 제출 로직을 부른다. createReading 은 redirect 를 던지고 createMatch 는 궁합 주소를
 * `{ ok, matchPath }` 로 감싸 돌려주므로 두 서버 액션 대신 그 안에서 부르는 submitReading·submitMatch 를 불러 경로를 읽는다.
 * store 가 'fail' 이면 그 제출 동안 결과·궁합 저장이 throw 한다. 지금 처리기는 이 오류를 화면에 담지 않아 이 함수가 store 오류로 적는다.
 */
async function submitForm(input: {
  locale: AppLocale;
  page: () => Promise<JSX.Element>;
  values: Readonly<Record<string, string>>;
  store: FormStoreMode;
  submit: (formData: FormData) => Promise<SubmitResult>;
  createdTable: "readings" | "matches";
}): Promise<FormSubmitObservation> {
  const { form, window } = renderInDom(await input.page());
  fillForm(form, input.values);
  const formData = new window.FormData(form);
  const serverFieldNames = [...new Set(formData.keys())];

  const spies =
    input.store === "fail"
      ? [
          vi.spyOn(storeModule, "saveReading").mockRejectedValue(new Error("저장소 쓰기 실패(시험 대역)")),
          vi.spyOn(storeModule, "saveMatch").mockRejectedValue(new Error("저장소 쓰기 실패(시험 대역)")),
          vi.spyOn(storeModule, "saveReadingAndMatch").mockRejectedValue(new Error("저장소 쓰기 실패(시험 대역)")),
        ]
      : [];
  const before = await countRows(input.createdTable);
  let outcome: FormSubmitObservation["outcome"];
  try {
    const result = await input.submit(formData);
    outcome = result.ok ? { ok: true, path: result.path } : { ok: false, errors: errorsOf(input.locale, result) };
  } catch (error) {
    // 저장소 대역을 켠 제출만 store 오류로 적는다. 'ok' 인데 던지면 원인이 가려지지 않게 그대로 던진다.
    if (input.store !== "fail") throw error;
    outcome = { ok: false, errors: [{ slot: "form", kind: "store", messageKey: "" }] };
  } finally {
    for (const spy of spies) spy.mockRestore();
  }
  const created = (await countRows(input.createdTable)) - before;

  return { serverFieldNames, outcome, created, view: await input.page() };
}

export function submitBirthFormForTest(input: {
  locale: AppLocale;
  values: Readonly<Record<string, string>>;
  start?: string;
  store: FormStoreMode;
}): Promise<FormSubmitObservation> {
  return submitForm({
    locale: input.locale,
    page: () => birthPageElement(input.locale, { start: input.start }),
    values: input.values,
    store: input.store,
    submit: submitReading,
    createdTable: "readings",
  });
}

export function submitInviteFormForTest(input: {
  locale: AppLocale;
  inviteId: string;
  values: Readonly<Record<string, string>>;
  store: FormStoreMode;
  creatorResultIds?: readonly string[];
}): Promise<FormSubmitObservation> {
  return submitForm({
    locale: input.locale,
    page: () => invitePageElement(input.locale, input.inviteId, { creatorResultIds: input.creatorResultIds }),
    values: input.values,
    store: input.store,
    submit: submitMatch,
    createdTable: "matches",
  });
}
