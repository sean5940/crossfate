/**
 * 세 화면을 여는 문맥과 칸을 채우고 읽는 도우미다.
 * 못 찾거나 못 누르면 던지지 않고 빈 값이나 거짓을 낸다. 실패는 시험의 단언이 말한다.
 */
import { isDeepStrictEqual } from "node:util";

import type { Browser, BrowserContext, Locator, Page } from "playwright";

import { sleep, tap, visible, visit, type GtagCall } from "../../epic-20261220/support/kit";
import { PHONE, type Viewport } from "../../crossfate-s3-design-md/support/browser";
import type { BirthSample } from "../fixtures/births";

export type Tool = "manse" | "iljin" | "taekil";
export const TOOLS: readonly Tool[] = ["manse", "iljin", "taekil"];
const SCREEN_NO: Readonly<Record<Tool, string>> = { manse: "01", iljin: "02", taekil: "03" };

/** 기준 시계다. 한국 시각 2027-01-15 12:00 이다. */
export const BASE_NOW = "2027-01-15T03:00:00Z";
export const BASE_TODAY = "2027-01-15";

export interface SeenRequest {
  method: string;
  url: string;
  body: string;
}

export interface Opened {
  context: BrowserContext;
  page: Page;
  /** 문맥의 모든 탭이 보낸 요청이다. */
  requests: SeenRequest[];
  /** 문맥의 모든 탭이 부른 gtag 인자다. 쪽을 옮겨도 남는다. */
  gtag: GtagCall[];
  /** 잡히지 않은 예외의 글이다. */
  errors: string[];
  /** 탭들이 머문 쪽 주소다. */
  visited: string[];
  close(): Promise<void>;
}

/** 앱이 넣는 `window.gtag` 를 감싸 호출 인자를 시험 쪽으로 바로 넘긴다. 앱이 넣기 전에는 undefined 다. */
const GTAG_PROBE = `(() => {
  let real;
  const wrapped = function () {
    let copy;
    try { copy = JSON.parse(JSON.stringify(Array.from(arguments))); } catch (e) { copy = [String(arguments[0]), String(arguments[1])]; }
    window.__recordGtag(copy);
    return real.apply(this, arguments);
  };
  Object.defineProperty(window, "gtag", {
    configurable: true,
    get() { return typeof real === "function" ? wrapped : undefined; },
    set(value) { real = value; },
  });
})();`;

export interface OpenOptions {
  viewport?: Viewport;
  now?: string;
  timezoneId?: string;
  cookies?: readonly { name: string; value: string }[];
}

/** 새 문맥과 탭 하나를 연다. `Date` 만 고정하고 타이머는 흐른다. 바깥 주소는 모두 끊는다. */
export async function openContext(browser: Browser, baseUrl: string, opts: OpenOptions = {}): Promise<Opened> {
  const [width, height] = opts.viewport ?? PHONE;
  const mobile = width < 768;
  const context = await browser.newContext({
    viewport: { width, height },
    isMobile: mobile,
    hasTouch: mobile,
    locale: "ko-KR",
    timezoneId: opts.timezoneId ?? "Asia/Seoul",
    colorScheme: "light",
  });
  context.setDefaultTimeout(5000);
  await context.clock.setFixedTime(opts.now ?? BASE_NOW);
  const requests: SeenRequest[] = [];
  const gtag: GtagCall[] = [];
  const errors: string[] = [];
  const visited: string[] = [];
  context.on("request", (request) => {
    requests.push({ method: request.method(), url: request.url(), body: request.postData() ?? "" });
  });
  context.on("page", (page) => {
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("framenavigated", (frame) => {
      if (frame === page.mainFrame() && frame.url() !== "about:blank") visited.push(frame.url());
    });
  });
  await context.route(/^https?:\/\/(?!127\.0\.0\.1)/, (route) => route.abort());
  await context.exposeBinding("__recordGtag", (_source, call: GtagCall) => {
    gtag.push(call);
  });
  await context.addInitScript(GTAG_PROBE);
  if (opts.cookies !== undefined && opts.cookies.length > 0) {
    await context.addCookies(opts.cookies.map((cookie) => ({ ...cookie, url: baseUrl, httpOnly: true })));
  }
  const page = await context.newPage();
  return { context, page, requests, gtag, errors, visited, close: () => context.close().catch(() => undefined) };
}

/** 문맥을 열고 화면 하나를 연다. */
export async function openTool(browser: Browser, baseUrl: string, tool: Tool, opts: OpenOptions = {}): Promise<Opened> {
  const opened = await openContext(browser, baseUrl, opts);
  await visit(opened.page, `${baseUrl}/${tool}`);
  return opened;
}

/** 같은 문맥에서 이어 쓰는 입력을 비우고 화면을 처음부터 연다. */
export async function reopenBlank(page: Page, baseUrl: string, tool: Tool): Promise<void> {
  await page.evaluate(() => sessionStorage.clear()).catch(() => undefined);
  await visit(page, `${baseUrl}/${tool}`);
}

export function el(page: Page, tool: Tool, name: string): Locator {
  return page.locator(`[data-ux-key="ux.manse_daily_taekil_i2.${SCREEN_NO[tool]}.${name}"]`);
}

/** 이어진 공백을 한 칸으로 줄인다. */
export function squash(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}

/** 보이는 글이다. 요소가 없거나 숨어 있으면 빈 문자열이다. */
export async function read(page: Page, tool: Tool, name: string): Promise<string> {
  return (await readAll(page, tool, name))[0] ?? "";
}

/** 같은 Key 를 가진 보이는 요소들의 글이다. 문서 차례다. */
export async function readAll(page: Page, tool: Tool, name: string): Promise<string[]> {
  const texts = await el(page, tool, name)
    .evaluateAll((nodes) =>
      nodes.filter((node) => node.getClientRects().length > 0).map((node) => (node as HTMLElement).innerText),
    )
    .catch((): string[] => []);
  return texts.map(squash);
}

/** 화면의 상태 값이다. 화면 요소가 안 보이면 null 이다. */
export async function statusOf(page: Page, tool: Tool): Promise<string | null> {
  const root = page.locator(`[data-date-tool="${tool}"]`).first();
  if (!(await root.isVisible().catch(() => false))) return null;
  return root.getAttribute("data-status").catch(() => null);
}

/** `readNow` 가 `expected` 와 같아질 때까지 기다린다. 끝내 다르면 마지막 값을 낸다. */
export async function settle<T>(readNow: () => Promise<T>, expected: T, timeout = 10_000): Promise<T> {
  const deadline = Date.now() + timeout;
  let last = await readNow();
  while (!isDeepStrictEqual(last, expected) && Date.now() < deadline) {
    await sleep(100);
    last = await readNow();
  }
  return last;
}

export function waitStatus(page: Page, tool: Tool, status: string): Promise<string | null> {
  return settle<string | null>(() => statusOf(page, tool), status);
}

/** Key 가 붙은 요소가 입력 칸이면 그것을, 감싸는 요소면 그 안의 첫 입력 칸을 낸다. */
async function control(page: Page, tool: Tool, name: string): Promise<Locator> {
  const holder = el(page, tool, name).first();
  if ((await holder.count()) === 0) return holder;
  if (await holder.evaluate((node) => node.matches("input, select")).catch(() => false)) return holder;
  const input = holder.locator("input").first();
  return (await input.count()) > 0 ? input : holder.locator("select").first();
}

async function isSelect(field: Locator): Promise<boolean> {
  return field.evaluate((node) => node.tagName === "SELECT", undefined, { timeout: 1000 }).catch(() => false);
}

/** 칸에 지금 보이는 값이다. 고르는 칸이면 고른 항목의 글이다. */
async function valueOf(field: Locator): Promise<string> {
  if ((await field.count()) === 0) return "(칸 없음)";
  return field
    .evaluate((node) => {
      const box = node as HTMLInputElement | HTMLSelectElement;
      if (box instanceof HTMLSelectElement) return box.value === "" ? "" : (box.selectedOptions[0]?.text ?? "");
      return box.value;
    })
    .then(squash)
    .catch(() => "(칸 없음)");
}

export interface BirthForm {
  year: string;
  month: string;
  day: string;
  time: string;
  place: string;
  gender: string;
}

/** 칸에 넣어 둔 값이다. 시각은 숫자만, 출생지는 고른 도시의 짧은 이름만 남긴다. */
export async function readForm(page: Page, tool: Tool): Promise<BirthForm> {
  const value = async (name: string) => valueOf(await control(page, tool, name));
  const place = await value("place_field");
  const time = await value("time_field");
  const pressed: string[] = [];
  for (const gender of ["female", "male"]) {
    if (await isPressed(page, tool, `gender_${gender}`)) pressed.push(gender);
  }
  return {
    year: await value("year_field"),
    month: await value("month_field"),
    day: await value("day_field"),
    time: /\d/.test(time) ? time.replace(/\D/g, "") : time,
    place: ["서울", "부산"].find((city) => place.startsWith(city)) ?? place,
    gender: pressed.join("+"),
  };
}

export function formOf(birth: BirthSample): BirthForm {
  const { year, month, day, time, place, gender } = birth;
  return { year, month, day, time, place, gender };
}

export async function isPressed(page: Page, tool: Tool, name: string): Promise<boolean> {
  return el(page, tool, name)
    .first()
    .getAttribute("aria-pressed", { timeout: 1000 })
    .then((value) => value === "true")
    .catch(() => false);
}

async function fillText(page: Page, tool: Tool, name: string, text: string): Promise<void> {
  const field = await control(page, tool, name);
  if (await isSelect(field)) {
    await field.selectOption(text === "" ? "" : { label: text }).catch(() => undefined);
    return;
  }
  const clock = await field.evaluate((node) => (node as HTMLInputElement).type === "time", undefined, { timeout: 1000 }).catch(() => false);
  await field.fill(clock && text !== "" ? `${text.slice(0, 2)}:${text.slice(2)}` : text).catch(() => undefined);
}

/** 도시 이름을 넣고 나온 목록에서 고른다. */
async function pickPlace(page: Page, tool: Tool, city: BirthSample["place"]): Promise<void> {
  const field = await control(page, tool, "place_field");
  if ((await valueOf(field)).startsWith(city) && city !== "") return;
  if (await isSelect(field)) {
    const label = await field
      .evaluate((node, name) => [...(node as HTMLSelectElement).options].find((o) => o.text.trim().startsWith(name))?.text ?? "", city)
      .catch(() => "");
    await field.selectOption(city === "" ? "" : { label }).catch(() => undefined);
    return;
  }
  await field.fill(city).catch(() => undefined);
  if (city !== "") await tap(page.getByRole("option", { name: new RegExp(`^${city}`) }), 5000);
}

/** 접힌 폼이면 「고치기」 로 편다. */
export async function openForm(page: Page, tool: Tool): Promise<void> {
  if (await el(page, tool, "year_field").first().isVisible().catch(() => false)) return;
  if (await el(page, tool, "edit_input").first().isVisible().catch(() => false)) await tap(el(page, tool, "edit_input"));
  await visible(el(page, tool, "year_field"), 5000);
}

/** 출생 입력을 모두 채운다. 앞에 넣은 값은 지운다. */
export async function fillBirth(page: Page, tool: Tool, birth: BirthSample): Promise<void> {
  await openForm(page, tool);
  await fillText(page, tool, "year_field", birth.year);
  await fillText(page, tool, "month_field", birth.month);
  await fillText(page, tool, "day_field", birth.day);
  await fillText(page, tool, "time_field", birth.time);
  await pickPlace(page, tool, birth.place);
  for (const gender of ["female", "male"] as const) {
    const wanted = birth.gender === gender;
    if ((await isPressed(page, tool, `gender_${gender}`)) !== wanted) await tap(el(page, tool, `gender_${gender}`), 3000);
  }
}

export async function press(page: Page, tool: Tool, name: string): Promise<boolean> {
  return tap(el(page, tool, name), 5000);
}

/** 출생 입력을 넣고 「결과 보기」 를 누른다. */
export async function submitBirth(page: Page, tool: Tool, birth: BirthSample): Promise<void> {
  await fillBirth(page, tool, birth);
  await press(page, tool, "submit");
}

export async function chooseMonth(page: Page, label: string): Promise<void> {
  const field = await control(page, "taekil", "month_select");
  await field.selectOption({ label }).catch(() => undefined);
}

export async function chosenMonth(page: Page): Promise<string> {
  return valueOf(await control(page, "taekil", "month_select"));
}

export async function monthOptions(page: Page): Promise<string[]> {
  const field = await control(page, "taekil", "month_select");
  const texts = await field.locator("option").allInnerTexts().catch((): string[] => []);
  return texts.map(squash);
}

/** 오류 글을 `aria-describedby` 로 가리키는 칸의 이름이다. 년·월·일 차례다. */
export async function fieldsPointingToError(page: Page, tool: Tool): Promise<string[]> {
  const errorId = await el(page, tool, "birth_error").first().getAttribute("id", { timeout: 1000 }).catch(() => null);
  const found: string[] = [];
  for (const name of ["year", "month", "day"]) {
    const field = await control(page, tool, `${name}_field`);
    const ids = (await field.getAttribute("aria-describedby", { timeout: 1000 }).catch(() => null)) ?? "";
    if (errorId !== null && ids.split(/\s+/).includes(errorId)) found.push(name);
  }
  return found;
}
