// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}
/**
 * 생년월일 폼과 초대 폼의 제출 칸 이름(`form-fields.json`)과 잘못된 날짜·저장소 오류 제출 뒤 오류 표시(`form-errors.json`)를 뽑는다 (TASK-0b 골든 추출).
 * 원천 커밋(7eb59099)에서만 돈다. 이 에픽의 새 심볼(`apps/web/test-support/epic-20261104*`)은 import 하지 않는다.
 * 일반 시험 실행에는 잡히지 않고 `vitest.extract.config.ts` 로만 돈다.
 *
 * 칸 이름과 서버 제출 결과는 TASK-0a 의 `submit*ForTest` 와 같은 방식으로 뽑는다. 페이지를 정적 마크업으로 그려 문서로 읽고
 * 칸을 속성으로 채운 뒤 폼 데이터로 `submitReading`·`submitMatch` 를 부른다. 저장소 대역은 메모리 대역이고 `failWrites` 가 참이면 쓰기가 던진다.
 * `view_error_display` 는 제출 뒤 다시 그린 정적 페이지의 표시다. 상태가 없어 오류가 실리지 않는다.
 *
 * `client` 는 같은 페이지를 브라우저처럼 그려(클라이언트 컴포넌트가 상태를 갖는다) 칸을 채우고 제출한 뒤 실제로 화면에 보인 오류 표시다.
 * 서버 액션이 던지면 오류 경계로 번져 화면이 사라지므로 그때는 `crashed: true` 다. 표시 요소는 `role`·`aria-live` 가 붙은 요소와 `#birth-error` 다.
 * 초대 화면은 만든 사람(소유 쿠키)과 받은 사람이 같은 폼을 쓰는지도 칸 이름으로 견준다.
 */

import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import type { JSX, ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import BirthPage from "@/app/[locale]/birth/page";
import InvitePage from "@/app/[locale]/invite/[id]/page";
import { withI18nProvider } from "@/components/open-step/refund-policy-page";
import { getMessages } from "@/i18n/messages";
import { submitMatch, submitReading, type SubmitResult } from "@/lib/birth-submit";
import { creatorCookieHeader } from "@/server/result-view/creator-check";
import { createFreeResultForTest } from "@/test-support/locale-flows";

import { React, ReactDOMServer } from "../../../../integration_test/acceptance/open-to-unlock/support/web-modules";
import { describeDisplay, findDisplayElements, type DisplayDescription } from "./display-probe";
import { writeGolden } from "./golden-write";

const world = vi.hoisted(() => ({
  readings: new Map<string, unknown>(),
  matches: new Map<string, unknown>(),
  failWrites: false,
  seq: 0,
  cookies: new Map<string, string>(),
}));

const SAVED_AT = "2026-11-02T01:00:00.000Z";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/lib/db", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  storeKind: () => "file" as const,
  store: () => ({
    kind: "file" as const,
    saveReading: async (input: unknown, nickname?: string) => {
      if (world.failWrites) throw new Error("저장소 쓰기 실패(추출 대역)");
      const row = { id: `r${++world.seq}`, input, nickname, createdAt: SAVED_AT };
      world.readings.set(row.id, row);
      return row;
    },
    getReading: async (id: string) => world.readings.get(id) ?? null,
    saveMatch: async (a: string, b: string) => {
      if (world.failWrites) throw new Error("저장소 쓰기 실패(추출 대역)");
      const row = { id: `m${++world.seq}`, a, b, createdAt: SAVED_AT };
      world.matches.set(row.id, row);
      return row;
    },
    listMatchesOf: async () => [],
    findMatchBetween: async () => null,
    deleteMatch: async () => undefined,
    getMatch: async (id: string) => world.matches.get(id) ?? null,
    deleteReading: async () => true,
  }),
}));
vi.mock("@/node_modules/next/headers.js", async () => ({
  headers: async () =>
    new Headers(world.cookies.size > 0 ? { cookie: [...world.cookies].map(([name, value]) => `${name}=${value}`).join("; ") } : {}),
  cookies: async () => ({
    get: (name: string) => (world.cookies.has(name) ? { name, value: world.cookies.get(name) } : undefined),
    getAll: () => [...world.cookies].map(([name, value]) => ({ name, value })),
    has: (name: string) => world.cookies.has(name),
    set: (name: string, value: string) => void world.cookies.set(name, value),
    delete: (name: string) => void world.cookies.delete(name),
  }),
}));
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useSearchParams: () => new URLSearchParams(),
  usePathname: () => "/",
  useRouter: () => ({ push: () => undefined, replace: () => undefined, refresh: () => undefined, prefetch: () => undefined }),
}));
vi.mock("@/node_modules/next/cache.js", () => ({ revalidatePath: () => undefined, revalidateTag: () => undefined }));

vi.setConfig({ testTimeout: 120_000 });

afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
  world.failWrites = false;
  world.cookies.clear();
});

/**
 * P1 에서 출생지 칸을 뺀 값이다. 출생지 숨은 칸(`placeName` 등)은 도시를 고른 뒤에야 폼에 생겨 처음 그린 폼에는 없다.
 * 칸을 속성으로 채우는 방식은 폼에 없는 칸 이름을 받으면 던지므로 넣지 않는다.
 */
const P1_VALUES: Readonly<Record<string, string>> = { date: "1990-05-17", time: "08:30", gender: "male", nickname: "별빛테스트" };
/** P2: 시각이 없다. 초대 폼에는 출생지 칸을 채우지 않는다. */
const P2_INVITE_VALUES: Readonly<Record<string, string>> = { date: "1985-11-03", unknownTime: "on", gender: "female" };
const INVALID_DATE = "1990-02-30";

type Values = Readonly<Record<string, string>>;
type PageMaker = () => Promise<JSX.Element>;

interface FormCase {
  page: PageMaker;
  values: Values;
  submit: (formData: FormData) => Promise<SubmitResult>;
  table: "readings" | "matches";
}

async function birthPage(): Promise<JSX.Element> {
  const page = await BirthPage({ params: Promise.resolve({ locale: "ko" }), searchParams: Promise.resolve({}) });
  return withI18nProvider("ko", page);
}

function invitePageOf(inviteId: string): PageMaker {
  return async () => withI18nProvider("ko", await InvitePage({ params: Promise.resolve({ locale: "ko", id: inviteId }) }));
}

/** 제출 버튼을 뺀 input·select·textarea 의 name 을 문서 순서대로 한 번씩 낸다. 비활성·미체크 칸도 든다. */
function formFieldNames(form: HTMLFormElement): string[] {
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

function staticForm(element: JSX.Element): HTMLFormElement {
  const doc = new DOMParser().parseFromString(`<!doctype html><body>${ReactDOMServer.renderToStaticMarkup(element)}</body>`, "text/html");
  const form = doc.querySelector("form");
  if (form === null) throw new Error("렌더한 페이지에 form 이 없다");
  return form;
}

/** 라디오는 값이 같은 것을 고르고 체크 상자는 "on" 일 때만 체크한다. 폼에 없는 칸 이름이면 던진다. */
function fillStatic(form: HTMLFormElement, values: Values): void {
  for (const [name, value] of Object.entries(values)) {
    const fields = Array.from(form.querySelectorAll<HTMLInputElement>(`[name="${name}"]`));
    if (fields.length === 0) throw new Error(`폼에 없는 칸이다: ${name}`);
    for (const field of fields) {
      if (field.type === "radio") field.checked = field.value === value;
      else if (field.type === "checkbox") field.checked = value === "on";
      else field.value = value;
    }
  }
}

/** 브라우저처럼 그린 폼에 이벤트로 값을 넣는다. 제어되는 라디오·체크 상자는 눌러서 바꾼다. */
function fillClient(form: HTMLFormElement, values: Values): void {
  for (const [name, value] of Object.entries(values)) {
    const fields = Array.from(form.querySelectorAll<HTMLInputElement>(`[name="${name}"]`));
    if (fields.length === 0) throw new Error(`폼에 없는 칸이다: ${name}`);
    for (const field of fields) {
      if (field.type === "radio") {
        if (field.value === value && !field.checked) fireEvent.click(field);
      } else if (field.type === "checkbox") {
        if (field.checked !== (value === "on")) fireEvent.click(field);
      } else {
        fireEvent.change(field, { target: { value } });
      }
    }
  }
}

function errorKeyOf(result: Extract<SubmitResult, { ok: false }>): string {
  const key = Object.entries(getMessages("ko").ui.errors).find(([, text]) => text === result.error)?.[0];
  if (key === undefined) throw new Error(`ui.errors 에 없는 오류 글: ${result.error}`);
  return `ui.errors.${key}`;
}

/**
 * 폼 안의 오류·상태 표시를 찾는다. 없으면 null, 둘 이상이면 던진다.
 * 폼 밖의 알림 영역(초대 링크 복사 안내 같은 `aria-live`)은 제출 결과가 아니라서 보지 않는다.
 */
function displayIn(root: ParentNode): DisplayDescription | null {
  const scope = root.querySelector("form") ?? root;
  const found = new Set<Element>([...findDisplayElements(scope), ...Array.from(scope.querySelectorAll("#birth-error"))]);
  if (found.size > 1) throw new Error(`표시 요소가 ${found.size}개다: ${[...found].map((el) => el.outerHTML).join(" | ")}`);
  const [only] = found;
  return only === undefined ? null : describeDisplay(only);
}

interface StaticRun {
  server_fields: string[];
  form_fields: string[];
  outcome: { ok: true } | { ok: false; errors: { slot: string; kind: string; message_key: string }[] };
  created: number;
  view_error_display: DisplayDescription | null;
}

/** TASK-0a 의 `submit*ForTest` 와 같은 순서다. 칸 이름은 채우기 전에 읽고 서버가 받은 칸은 채운 뒤 폼 데이터로 읽는다. */
async function runStatic(input: FormCase, opts: { values: Values; store: "ok" | "fail" }): Promise<StaticRun> {
  const form = staticForm(await input.page());
  const formFields = formFieldNames(form);
  fillStatic(form, opts.values);
  const serverFields = [...new Set(new FormData(form).keys())];
  const formData = new FormData(form);

  world.failWrites = opts.store === "fail";
  const before = world[input.table].size;
  let outcome: StaticRun["outcome"];
  try {
    const result = await input.submit(formData);
    outcome = result.ok ? { ok: true } : { ok: false, errors: [{ slot: result.errorField ?? "form", kind: "validation", message_key: errorKeyOf(result) }] };
  } catch (error) {
    if (opts.store !== "fail") throw error;
    outcome = { ok: false, errors: [{ slot: "form", kind: "store", message_key: "" }] };
  } finally {
    world.failWrites = false;
  }
  const created = world[input.table].size - before;

  const view = staticForm(await input.page()).ownerDocument;
  return { server_fields: serverFields, form_fields: formFields, outcome, created, view_error_display: displayIn(view) };
}

class Boundary extends React.Component<{ onError: (error: unknown) => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError(): { failed: boolean } {
    return { failed: true };
  }
  componentDidCatch(error: unknown): void {
    this.props.onError(error);
  }
  render(): ReactNode {
    return this.state.failed ? null : this.props.children;
  }
}

async function runClient(input: FormCase, opts: { values: Values; store: "ok" | "fail" }): Promise<{ display: DisplayDescription | null; crashed: boolean }> {
  const errors: unknown[] = [];
  world.failWrites = opts.store === "fail";
  const { container } = render(React.createElement(Boundary, { onError: (error) => errors.push(error) }, await input.page()));
  const form = container.querySelector("form");
  if (form === null) throw new Error("브라우저처럼 그린 페이지에 form 이 없다");
  fillClient(form, opts.values);
  fireEvent.submit(form);
  await waitFor(() => expect(displayIn(container) !== null || errors.length > 0).toBe(true), { timeout: 3000 }).catch(() => undefined);
  await new Promise((resolve) => setTimeout(resolve, 100));
  const display = displayIn(container);
  world.failWrites = false;
  cleanup();
  return { display, crashed: errors.length > 0 };
}

function sorted(names: readonly string[]): string[] {
  return [...names].sort();
}

describe("폼 골든", () => {
  it("form-fields 와 form-errors", async () => {
    vi.stubEnv("OWNER_SECRET", "extract-owner-secret");
    const inviter = await createFreeResultForTest({ birthDate: "1990-05-17", birthTime: "08:30", locale: "ko", gender: "male" });
    const inviteId = inviter.resultId;

    const birth: FormCase = { page: birthPage, values: P1_VALUES, submit: submitReading, table: "readings" };
    const guest: FormCase = { page: invitePageOf(inviteId), values: P2_INVITE_VALUES, submit: submitMatch, table: "matches" };

    // 만든 사람: 소유 쿠키를 요청 쿠키로 둔다.
    world.cookies.clear();
    for (const part of (await creatorCookieHeader([inviteId])).split(";")) {
      const at = part.indexOf("=");
      if (at > 0) world.cookies.set(part.slice(0, at).trim(), part.slice(at + 1).trim());
    }
    expect(world.cookies.size).toBe(1);
    const okOwner = await runStatic(guest, { values: P2_INVITE_VALUES, store: "ok" });
    world.cookies.clear();

    const okBirth = await runStatic(birth, { values: P1_VALUES, store: "ok" });
    const okGuest = await runStatic(guest, { values: P2_INVITE_VALUES, store: "ok" });
    expect(okBirth.outcome.ok).toBe(true);
    expect(okGuest.outcome.ok).toBe(true);
    expect(okOwner.outcome.ok).toBe(true);

    const sameForm =
      JSON.stringify(sorted(okOwner.form_fields)) === JSON.stringify(sorted(okGuest.form_fields)) &&
      JSON.stringify(sorted(okOwner.server_fields)) === JSON.stringify(sorted(okGuest.server_fields));

    writeGolden("form-fields.json", {
      forms: {
        birth: { form_fields: sorted(okBirth.form_fields), server_fields: sorted(okBirth.server_fields) },
        invite_guest: { form_fields: sorted(okGuest.form_fields), server_fields: sorted(okGuest.server_fields) },
        invite_owner: { form_fields: sorted(okOwner.form_fields), server_fields: sorted(okOwner.server_fields) },
      },
      invite_owner_same_form_as_guest: sameForm,
    });

    const errors: Record<string, unknown> = {};
    for (const [name, input] of [["birth", birth], ["invite_guest", guest]] as const) {
      const invalidValues = { ...input.values, date: INVALID_DATE };
      const invalid = await runStatic(input, { values: invalidValues, store: "ok" });
      const invalidClient = await runClient(input, { values: invalidValues, store: "ok" });
      const failed = await runStatic(input, { values: input.values, store: "fail" });
      const failedClient = await runClient(input, { values: input.values, store: "fail" });
      const pick = (run: StaticRun, client: { display: DisplayDescription | null; crashed: boolean }) => ({
        ok: false,
        errors: run.outcome.ok ? [] : run.outcome.errors,
        created: run.created,
        view_error_display: run.view_error_display,
        client,
      });
      expect(invalid.outcome.ok).toBe(false);
      expect(failed.outcome.ok).toBe(false);
      errors[name] = { invalid_date: pick(invalid, invalidClient), store_fail: pick(failed, failedClient) };
    }

    writeGolden("form-errors.json", errors);
  });
});
