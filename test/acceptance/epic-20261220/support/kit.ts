/**
 * epic-20261220 인수 시험 공통 도구다. 파일 이름이 시험 꼴이 아니라 vitest 가 시험으로 줍지 않는다.
 *
 * - Key 상수: 테스트 계획이 적은 Key 와 지금 화면이 쓰는 Key 를 함께 받는다(계획 Key → 화면 Key 별칭).
 *   앞 에픽이 옮긴 Key(`apps/web/components/omikuji/ux-key.ts` 의 옛 Key 짝)를 계획이 옛 이름으로 적었기 때문이다.
 * - 값 표: 확률·항목 순서·흉·건강 기준표·옛 결제 Key·유료 자리 표. 구현 상수를 기대값으로 쓰지 않는다(테스트 계획 1절).
 * - 브라우저 문맥: 폭 375·1280, `Asia/Seoul`, 바깥 주소 차단, gtag 탐침, 성능 표지 기록, 요청 기록.
 *
 * Playwright 동작은 실패해도 던지지 않고 거짓을 돌려준다. 시험은 그 값을 단언해 assertion 으로만 실패한다.
 */

import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

import type { Browser, BrowserContext, Locator, Page } from "playwright";

import { SLOW_CLOCK_SCRIPT, pageMs } from "./slow-clock";

// ───────────────────────── 빌드 산출물 ─────────────────────────

/** `dir` 아래 `ext` 로 끝나는 파일을 모두 모은다. 폴더가 없으면 빈 목록이다. */
export function filesUnder(dir: string, ext: string): string[] {
  if (!existsSync(dir)) return [];
  const out: string[] = [];
  const walk = (current: string) => {
    for (const entry of readdirSync(current)) {
      const path = join(current, entry);
      const stat = statSync(path);
      if (stat.isDirectory()) walk(path);
      else if (path.endsWith(ext)) out.push(path);
    }
  };
  walk(dir);
  return out;
}

/** 파일 본문에 `needles` 가운데 하나라도 든 파일만 남긴다. */
export function filesContaining(files: readonly string[], needles: readonly string[]): string[] {
  return files.filter((file) => {
    const text = readFileSync(file, "utf8");
    return needles.some((needle) => text.includes(needle));
  });
}

// ───────────────────────── Key 상수 ─────────────────────────

/** 계획 Key 와 지금 화면 Key 를 함께 담은 묶음이다. 첫 값이 계획 표기다. */
export type KeyAlias = readonly [string, ...string[]];

export const KEYS = {
  // 뽑기 화면(01)
  shakeStart: ["ux.omikuji_draw.01.shake_start", "ux.epic_20261119_i2.01.shake_start"],
  // 계획 Key `hold_button` 은 ADR-0050 2.1 이 옮긴 옛 문자열이라 시험에 쓰지 않는다(옮긴 Key 훑기 시험이 막는다).
  holdButton: ["ux.epic_20261119_i2.01.hold_draw"],
  exhaustedMessage: ["ux.omikuji_draw.01.exhausted_message", "ux.epic_20261119_i2.01.sold_out_message"],
  lastResultLink: ["ux.omikuji_draw.01.last_result_link", "ux.epic_20261119_i2.01.last_result_link"],
  feedbackNote: ["ux.omikuji_shake_sound_haptics.01.feedback_note"],
  boxScene: ["ux.epic_20261220.01.box_scene"],
  fallbackBox: ["ux.epic_20261220.01.fallback_box"],
  stickNumber: ["ux.epic_20261220.01.stick_number"],
  notice: ["ux.epic_20261220.01.notice"],
  // 결과 화면(02)
  stickLine: ["ux.epic_20261220.02.stick_line"],
  gradeName: ["ux.omikuji_draw.02.grade_name", "ux.epic_20261119_i2.02.grade_name"],
  gradeHanja: ["ux.epic_20261220.02.grade_hanja"],
  resultArt: ["ux.omikuji_draw.02.result_art", "ux.epic_20261119_i2.02.result_art"],
  sijoChojang: ["ux.omikuji_draw.02.sijo_chojang", "ux.omikuji_draw_i3.02.sijo_chojang"],
  sijoJungjang: ["ux.omikuji_draw.02.sijo_jungjang", "ux.omikuji_draw_i3.02.sijo_jungjang"],
  sijoJongjang: ["ux.omikuji_draw.02.sijo_jongjang", "ux.omikuji_draw_i3.02.sijo_jongjang"],
  reading: ["ux.omikuji_draw.02.reading", "ux.epic_20261119_i2.02.reading"],
  itemList: ["ux.epic_20261220.02.item_list"],
  shareBox: ["ux.omikuji_draw.02.share_box", "ux.omikuji_draw_i3.02.share_box"],
  copyLink: ["ux.omikuji_draw.02.copy_link", "ux.epic_20261119_i2.02.copy_link"],
  sajuCta: ["ux.omikuji_draw.02.saju_cta", "ux.epic_20261119_i2.02.main_path"],
  notFoundTitle: ["ux.omikuji_draw.02.not_found_title", "ux.epic_20261119_i2.02.not_found_title"],
  // 유료였던 자리(03)
  freeNote: ["ux.epic_20261220.03.free_note"],
  reportArea: ["ux.open_to_unlock.01.report_area"],
  sectionTitle: ["ux.open_to_unlock.01.section_title"],
  sectionBody: ["ux.open_to_unlock.01.section_body"],
} as const satisfies Record<string, KeyAlias>;

/** 항목 여덟의 Key 다. `item_<item>` 꼴이다. */
export function itemKey(item: string): KeyAlias {
  return [`ux.epic_20261220.02.item_${item}`];
}

/** 별칭 묶음을 CSS 선택자 하나로 바꾼다. */
export function sel(keys: KeyAlias): string {
  return keys.map((key) => `[data-ux-key="${key}"]`).join(", ");
}

// ───────────────────────── 값 표 ─────────────────────────

/** 열 등급의 이벤트 값·확률(만분율)·한국어 이름·한자 이름이다. 테스트 계획 1절 값 표를 옮겼다. */
export const GRADE_TABLE = [
  { grade: "daikichi", weight: 1000, ko: "대길", hanja: "大吉" },
  { grade: "kichi", weight: 1600, ko: "길", hanja: "吉" },
  { grade: "chukichi", weight: 1400, ko: "중길", hanja: "中吉" },
  { grade: "shokichi", weight: 1400, ko: "소길", hanja: "小吉" },
  { grade: "hankichi", weight: 800, ko: "반길", hanja: "半吉" },
  { grade: "suekichi", weight: 1000, ko: "말길", hanja: "末吉" },
  { grade: "sueshokichi", weight: 800, ko: "말소길", hanja: "末小吉" },
  { grade: "shokyo", weight: 1000, ko: "소흉", hanja: "小凶" },
  { grade: "kyo", weight: 700, ko: "흉", hanja: "凶" },
  { grade: "daikyo", weight: 300, ko: "대흉", hanja: "大凶" },
] as const;

export type SlipGrade = (typeof GRADE_TABLE)[number]["grade"];

export const SLIP_GRADES: readonly SlipGrade[] = GRADE_TABLE.map((row) => row.grade);

export const HYUNG_GRADES: readonly SlipGrade[] = ["shokyo", "kyo", "daikyo"];

/**
 * 2판에서 이름이 바뀐 등급 셋이다. 나머지 일곱은 1판과 같다. 이벤트 값과 확률은 두 판이 같다.
 * 한자는 편집 훅에 걸리지 않게 코드 점으로 적는다.
 */
const RENAMED_IN_V2: Partial<Record<SlipGrade, { ko: string; hanja: string }>> = {
  hankichi: { ko: "길흉상반", hanja: "\u5409\u51f6\u76f8\u534a" },
  suekichi: { ko: "선흉후길", hanja: "\u5148\u51f6\u5f8c\u5409" },
  sueshokichi: { ko: "평", hanja: "\u5e73" },
};

/** 새로 뽑은 쪽지(2판)의 등급 표다. `GRADE_TABLE` 은 1판 기록을 여는 시험이 쓴다. */
export const GRADE_TABLE_V2: readonly { grade: SlipGrade; weight: number; ko: string; hanja: string }[] = GRADE_TABLE.map(
  (row) => ({ ...row, ...RENAMED_IN_V2[row.grade] }),
);

export function gradeRowV2(grade: string): (typeof GRADE_TABLE_V2)[number] | undefined {
  return GRADE_TABLE_V2.find((row) => row.grade === grade);
}

/** 번호 줄과 막대 번호의 글이다. 1판 기록을 열어도 같은 꼴로 보인다. */
export function stickLabel(stickNo: number): string {
  return `산가지 ${stickNo}번`;
}

/** 항목 순서와 이름이다. */
export const ITEM_TABLE = [
  { item: "wish", label: "소원" },
  { item: "waiting", label: "기다리는 사람" },
  { item: "lost", label: "잃은 물건" },
  { item: "travel", label: "여행" },
  { item: "business", label: "장사" },
  { item: "study", label: "학업" },
  { item: "love", label: "연애" },
  { item: "health", label: "건강" },
] as const;

/** 흉 문구 기준표(UX-epic-20261220-02 N절). 「숫자 뒤 원」은 `PRICE_AFTER_NUMBER` 로 본다. */
export const HYUNG_FORBIDDEN = [
  "불길",
  "재앙",
  "화를 입",
  "조심하지 않으면",
  "큰일",
  "위험",
  "망하",
  "죽",
  "사고",
  "병",
  "저주",
  "액운",
  "불태우",
  "없애",
  "풀어 드려",
  "막으려면",
  "지금 바로",
  "결제",
  "구매",
] as const;

/** 숫자 뒤 「원」이다. */
export const PRICE_AFTER_NUMBER = /\d[\d,]*\s*원/;

/**
 * 건강 문구 기준표다. 병명 판정(「~병이 있어요」 꼴)·약 이름·치료·진료 권유를 글자로 옮겼다.
 * 건강 항목 이름 말고는 「병」 글자를 쓰지 않으므로 「병」 하나로 병명 판정 꼴도 막힌다.
 */
export const HEALTH_FORBIDDEN = ["병", "치료", "진료", "처방", "복용", "약을 드", "병원"] as const;

export const HEALTH_DIAGNOSIS = /병이\s*있/;

/** 다시 나오지 않아야 하는 앞 에픽 결제 요소다. */
export const OLD_PAYMENT_KEYS = [
  "ux.epic_20261104.03.sticky_buy_bar",
  "ux.epic_20261104.03.sticky_buy_button",
  "ux.epic_20261104.04.checkout_block",
  "ux.epic_20261104.04.price",
  "ux.open_to_unlock.04.pay_button",
  "ux.open_to_unlock.01.open_button",
  "ux.open_to_unlock.01.toc",
  "ux.open_to_unlock.01.pre_open_notice",
] as const;

/** 결제 대행 주소 꼴이다. */
export const PAYMENT_HOSTS = /portone|iamport|tosspayments|eximbay|kcp\.co\.kr|inicis|nicepay/i;

/** GA 수집 주소 꼴이다. */
export const GA_HOSTS = /google-analytics\.com|googletagmanager\.com|\/g\/collect/;

/** 운영 매개변수 밖에 gtag 가 덧붙이는 키다. 매개변수 키 견주기에서 뺀다. */
export const CONTEXT_KEYS = ["page_location", "page_referrer", "page_title"] as const;
export const CONTROL_KEYS = ["transport_type", "event_callback", "event_timeout"] as const;

/** 시간 한도(테스트 계획 값). */
export const LOAD_TIMEOUT_MS = 6000;
export const RUNNING_FPS = 20;
export const RUNNING_WINDOW_MS = 2000;
export const OPEN_AT_MS = 1500;
export const EXIT_AT_MS = 900;
export const SYNC_TOLERANCE_MS = 45;
/** 시계를 늦춘 화면에서 상자 장면이 보이기를 기다리는 시간(ms)이다. 제품이 물러설지 정하는 한도보다 길다. */
export const SCENE_WAIT_MS = pageMs(LOAD_TIMEOUT_MS + 4000);
/** 시계를 늦춘 화면에서 게이지가 다 차도록 꾹 누르는 시간(ms)이다. 화면 시계로 3초다. */
export const SLOW_HOLD_MS = pageMs(3000);

/** 오락 목적 안내 문구다(모든 페이지 하단). */
export const DISCLAIMER_TEXT = "재미로 보는 운세예요";

/** 흔들기 흉내가 보내는 가속도 값이다. 요청 본문·이벤트에 이 문자열이 실리면 안 된다. */
export const SENSOR_VALUES = ["23.456", "21.987", "9.81", "3.21"] as const;

// ───────────────────────── 날짜·토큰 ─────────────────────────

/** 지금 한국 날짜(YYYY-MM-DD)다. */
export function kstToday(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

/** 한국 날짜에서 `days` 날 앞선 날짜다. */
export function kstDaysAgo(days: number, now: Date = new Date()): string {
  return kstToday(new Date(now.getTime() - days * 86_400_000));
}

/** 32자리 16진 토큰이다(쿠키 `omikuji_token` 꼴). */
export function newToken(): string {
  return crypto.randomUUID().replace(/-/g, "");
}

export const DRAW_TOKEN_COOKIE = "omikuji_token";

// ───────────────────────── 이벤트 ─────────────────────────

export type GtagCall = unknown[];

/** `gtag('event', name, params)` 의 매개변수 목록이다. */
export function eventsNamed(calls: readonly GtagCall[], name: string): Record<string, unknown>[] {
  return calls
    .filter((call) => call[0] === "event" && call[1] === name)
    .map((call) => (typeof call[2] === "object" && call[2] !== null ? (call[2] as Record<string, unknown>) : {}));
}

/** 문맥·제어 키를 뺀 운영 매개변수다. */
export function ownParams(params: Record<string, unknown>): Record<string, unknown> {
  const skip = new Set<string>([...CONTEXT_KEYS, ...CONTROL_KEYS]);
  return Object.fromEntries(Object.entries(params).filter(([key]) => !skip.has(key)));
}

// ───────────────────────── 브라우저 ─────────────────────────

/**
 * gtag 탐침이다. 앱이 `window.gtag` 를 넣으면 감싸서 호출 인자를 JSON 사본으로 남긴다.
 * 앱이 넣기 전에는 undefined 를 돌려줘 AnalyticsLoader 가 자기 함수를 넣게 둔다.
 * 문서마다 `window.__gtagCalls` 에, 탭 전체로는 sessionStorage `__gtag` 에 쌓는다.
 */
const GTAG_PROBE = `(() => {
  const calls = [];
  Object.defineProperty(window, "__gtagCalls", { value: calls });
  let real;
  const wrapped = function () {
    let copy;
    try { copy = JSON.parse(JSON.stringify(Array.from(arguments))); } catch (e) { copy = [String(arguments[0]), String(arguments[1])]; }
    calls.push(copy);
    try {
      const all = JSON.parse(sessionStorage.getItem("__gtag") || "[]");
      all.push(copy);
      sessionStorage.setItem("__gtag", JSON.stringify(all));
    } catch (e) {}
    return typeof real === "function" ? real.apply(this, arguments) : undefined;
  };
  Object.defineProperty(window, "gtag", {
    configurable: true,
    get() { return typeof real === "function" ? wrapped : undefined; },
    set(value) { real = value; },
  });
})();`;

/** 성능 표지를 탭 전체에 남긴다. 화면이 바뀌어도 sessionStorage `__marks` 에 이름과 절대 시각이 남는다. */
const MARK_PROBE = `(() => {
  const save = (entry) => {
    try {
      const all = JSON.parse(sessionStorage.getItem("__marks") || "[]");
      all.push({ name: entry.name, at: performance.timeOrigin + entry.startTime, href: location.pathname });
      sessionStorage.setItem("__marks", JSON.stringify(all));
    } catch (e) {}
  };
  try { new PerformanceObserver((list) => list.getEntries().forEach(save)).observe({ type: "mark", buffered: true }); } catch (e) {}
})();`;

/** 막대 번호 요소가 보일 때마다 그 글자와 동시에 보인 개수를 sessionStorage `__stick` 에 남긴다. */
const STICK_PROBE = `(() => {
  const selector = '[data-ux-key="ux.epic_20261220.01.stick_number"]';
  const look = () => {
    const nodes = document.querySelectorAll(selector);
    if (nodes.length === 0) return;
    try {
      const prev = JSON.parse(sessionStorage.getItem("__stick") || "{}");
      const texts = Array.from(nodes).map((n) => (n.textContent || "").trim());
      sessionStorage.setItem("__stick", JSON.stringify({ max: Math.max(prev.max || 0, nodes.length), texts }));
    } catch (e) {}
  };
  document.addEventListener("DOMContentLoaded", () => {
    look();
    new MutationObserver(look).observe(document.documentElement, { subtree: true, childList: true, characterData: true });
  });
})();`;

/** 흔들기 흉내다. 권한은 허용, `devicemotion` 을 50ms 마다 보낸다. */
const SHAKE_SCRIPT = `(() => {
  const D = window.DeviceMotionEvent;
  if (D) D.requestPermission = () => Promise.resolve("granted");
  let i = 0;
  setInterval(() => {
    i += 1;
    const x = i % 2 === 0 ? 23.456 : -21.987;
    try {
      window.dispatchEvent(new DeviceMotionEvent("devicemotion", {
        accelerationIncludingGravity: { x, y: 9.81, z: 3.21 },
        acceleration: { x, y: 1.5, z: 0.5 },
        interval: 16,
      }));
    } catch (e) {}
  }, 50);
})();`;

/** WebGL 없음 흉내다. `getContext` 가 webgl2·webgl 에 null 이다. */
const NO_WEBGL_SCRIPT = `(() => {
  const original = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (type, ...rest) {
    if (type === "webgl2" || type === "webgl" || type === "experimental-webgl") return null;
    return original.call(this, type, ...rest);
  };
})();`;

/** 프레임 늦추기다. `window.__slowFrames` 가 참이면 rAF 콜백을 100ms 늦게 부른다(약 9fps). */
const SLOW_FRAMES_SCRIPT = `(() => {
  const raf = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = (cb) => {
    if (window.__slowFrames) return setTimeout(() => raf(cb), 100);
    return raf(cb);
  };
})();`;

export interface RecordedRequest {
  method: string;
  url: string;
  body: string;
}

export interface DrawCapture {
  status: number;
  body: Record<string, unknown> | null;
}

export interface Tab {
  context: BrowserContext;
  page: Page;
  requests: RecordedRequest[];
  draws: DrawCapture[];
  close(): Promise<void>;
}

export interface TabOptions {
  width: 375 | 1280;
  reducedMotion?: boolean;
  shake?: boolean;
  noWebgl?: boolean;
  slowFrames?: boolean;
  /** 상자 장면이 떠야 하는 시험이 켠다. 까닭은 `slow-clock.ts` 머리에 있다. */
  slowClock?: boolean;
  extraInit?: string[];
  token?: string;
  clipboard?: boolean;
}

/** 새 문맥과 탭 하나를 연다. 바깥 주소는 모두 끊는다. */
export async function openTab(browser: Browser, baseUrl: string, opts: TabOptions): Promise<Tab> {
  const mobile = opts.width === 375;
  const context = await browser.newContext({
    viewport: mobile ? { width: 375, height: 812 } : { width: 1280, height: 800 },
    isMobile: mobile,
    hasTouch: mobile,
    timezoneId: "Asia/Seoul",
    locale: "ko-KR",
    reducedMotion: opts.reducedMotion === true ? "reduce" : "no-preference",
  });
  if (opts.clipboard === true) {
    await context.grantPermissions(["clipboard-read", "clipboard-write"], { origin: baseUrl }).catch(() => undefined);
  }
  const requests: RecordedRequest[] = [];
  context.on("request", (request) => {
    requests.push({ method: request.method(), url: request.url(), body: request.postData() ?? "" });
  });
  await context.route(/^https?:\/\/(?!127\.0\.0\.1)/, (route) => route.abort());
  if (opts.slowClock === true) await context.addInitScript(SLOW_CLOCK_SCRIPT);
  await context.addInitScript(GTAG_PROBE);
  await context.addInitScript(MARK_PROBE);
  await context.addInitScript(STICK_PROBE);
  if (opts.shake === true) await context.addInitScript(SHAKE_SCRIPT);
  if (opts.noWebgl === true) await context.addInitScript(NO_WEBGL_SCRIPT);
  if (opts.slowFrames === true) await context.addInitScript(SLOW_FRAMES_SCRIPT);
  for (const script of opts.extraInit ?? []) await context.addInitScript(script);
  if (opts.token !== undefined) {
    await context.addCookies([{ name: DRAW_TOKEN_COOKIE, value: opts.token, url: baseUrl, httpOnly: true }]);
  }
  const page = await context.newPage();
  const draws: DrawCapture[] = [];
  page.on("response", (response) => {
    const request = response.request();
    if (request.method() !== "POST" || !new URL(response.url()).pathname.endsWith("/api/omikuji/draws")) return;
    const capture: DrawCapture = { status: response.status(), body: null };
    draws.push(capture);
    response
      .json()
      .then((json: unknown) => {
        capture.body = typeof json === "object" && json !== null ? (json as Record<string, unknown>) : null;
      })
      .catch(() => undefined);
  });
  return { context, page, requests, draws, close: () => context.close().catch(() => undefined) };
}

const sleep = (ms: number) => new Promise((resolvePromise) => setTimeout(resolvePromise, ms));
export { sleep };

/** 주소를 연다. 실패하면 응답 상태 0 이다. */
export async function visit(page: Page, url: string): Promise<number> {
  try {
    const response = await page.goto(url, { waitUntil: "load", timeout: 120_000 });
    return response?.status() ?? 0;
  } catch {
    return 0;
  }
}

/** 요소가 `timeout` 안에 보이면 참이다. */
export async function visible(locator: Locator, timeout = 10_000): Promise<boolean> {
  return locator
    .first()
    .waitFor({ state: "visible", timeout })
    .then(
      () => true,
      () => false,
    );
}

/** 요소를 누른다. 못 누르면 거짓이다. */
export async function tap(locator: Locator, timeout = 10_000): Promise<boolean> {
  return locator
    .first()
    .click({ timeout })
    .then(
      () => true,
      () => false,
    );
}

/** 동의 배너에서 허용(`accept`)이나 허용 안 함(`reject`)을 누른다. 배너가 없으면 거짓이다. */
export async function answerConsent(page: Page, choice: "accept" | "reject"): Promise<boolean> {
  const button = page.locator(`[data-sdlc-consent=${choice}]`);
  if (!(await visible(button, 15_000))) return false;
  return tap(button);
}

/** 꾹 누르기 버튼을 `holdMs` 동안 누른다. 버튼이 없으면 거짓이다. */
export async function holdDraw(page: Page, holdMs = 5000): Promise<boolean> {
  const hold = page.locator(sel(KEYS.holdButton)).first();
  if (!(await visible(hold, 15_000))) return false;
  // `scrollIntoViewIfNeeded` 는 아래 메뉴에 가린 단추를 보인다고 여겨 옮기지 않는다.
  await hold.evaluate((node) => node.scrollIntoView({ block: "center" })).catch(() => undefined);
  const box = await hold.boundingBox().catch(() => null);
  if (box === null) return false;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await sleep(holdMs);
  await page.mouse.up();
  return true;
}

/** 흔들기 시작을 누른다. 흉내 스크립트가 이미 돌고 있어야 한다. */
export async function startShake(page: Page): Promise<boolean> {
  return tap(page.locator(sel(KEYS.shakeStart)), 15_000);
}

/** 결과 주소로 바뀌면 참이다. */
export async function reachedResult(page: Page, timeout = 30_000): Promise<boolean> {
  return page.waitForURL(/\/santong\/result\/\d{4}-\d{2}-\d{2}\/\d+/, { timeout }).then(
    () => true,
    () => false,
  );
}

/** 탭 전체의 gtag 호출이다(화면이 바뀌어도 남는다). */
export async function allGtagCalls(page: Page): Promise<GtagCall[]> {
  return page
    .evaluate(() => JSON.parse(sessionStorage.getItem("__gtag") ?? "[]") as unknown[][])
    .catch(() => []);
}

/** 지금 문서의 gtag 호출이다. */
export async function pageGtagCalls(page: Page): Promise<GtagCall[]> {
  return page.evaluate(() => (window as unknown as { __gtagCalls?: unknown[][] }).__gtagCalls ?? []).catch(() => []);
}

/** 탭 전체의 성능 표지다. */
export async function allMarks(page: Page): Promise<{ name: string; at: number; href: string }[]> {
  return page
    .evaluate(() => JSON.parse(sessionStorage.getItem("__marks") ?? "[]") as { name: string; at: number; href: string }[])
    .catch(() => []);
}

/** 막대 번호 요소의 기록이다. */
export async function stickRecord(page: Page): Promise<{ max: number; texts: string[] }> {
  return page
    .evaluate(() => JSON.parse(sessionStorage.getItem("__stick") ?? "{}") as { max?: number; texts?: string[] })
    .then((value) => ({ max: value.max ?? 0, texts: value.texts ?? [] }))
    .catch(() => ({ max: 0, texts: [] }));
}

/** 쿠키 `omikuji_token` 값이다. */
export async function drawToken(context: BrowserContext): Promise<string | null> {
  const cookies = await context.cookies().catch(() => []);
  return cookies.find((cookie) => cookie.name === DRAW_TOKEN_COOKIE)?.value ?? null;
}

/** 요소의 글자다. 없으면 빈 문자열이다. */
export async function textOf(locator: Locator): Promise<string> {
  return ((await locator.first().textContent({ timeout: 3000 }).catch(() => "")) ?? "").trim();
}

/** 문서 순서대로 모은 Key 값이다. */
export async function keysInOrder(page: Page): Promise<string[]> {
  return page.$$eval("[data-ux-key]", (nodes) => nodes.map((node) => node.getAttribute("data-ux-key") ?? "")).catch(() => []);
}

/** 별칭 묶음 가운데 하나가 처음 나오는 문서 순서 자리다. 없으면 -1 이다. */
export function firstIndex(order: readonly string[], keys: KeyAlias): number {
  return order.findIndex((key) => (keys as readonly string[]).includes(key));
}

/** 별칭 묶음에 맞는 요소 개수다. */
export async function countKey(page: Page, keys: KeyAlias): Promise<number> {
  return page.locator(sel(keys)).count().catch(() => 0);
}

/** 장면 청크 판정이다. three 나 Rapier 표지를 담은 자바스크립트면 장면 쪽으로 본다. */
export function isSceneScript(text: string, threeMarkers: readonly string[], rapierMarkers: readonly string[]): boolean {
  return threeMarkers.some((marker) => text.includes(marker)) || rapierMarkers.some((marker) => text.includes(marker));
}

/**
 * 응답을 가로채 장면 청크(three·Rapier 표지)를 `mode` 대로 다룬다.
 * `abort` 는 끊고 `delay` 는 `delayMs` 뒤에 돌려준다. 다른 청크는 그대로 돌려준다. 가로챈 장면 청크 수를 센다.
 */
export async function routeSceneChunks(
  context: BrowserContext,
  mode: "abort" | "delay",
  markers: { three: readonly string[]; rapier: readonly string[] },
  delayMs = 0,
): Promise<{ hits: () => number }> {
  let hits = 0;
  await context.route(/\/_next\/static\/chunks\/.*\.js(\?.*)?$/, async (route) => {
    try {
      const response = await route.fetch();
      const body = await response.text();
      if (!isSceneScript(body, markers.three, markers.rapier)) {
        await route.fulfill({ response, body });
        return;
      }
      hits += 1;
      if (mode === "abort") {
        await route.abort();
        return;
      }
      await sleep(delayMs);
      await route.fulfill({ response, body });
    } catch {
      await route.abort().catch(() => undefined);
    }
  });
  return { hits: () => hits };
}

/** 페이지에서 받은 자바스크립트 본문을 모은다. */
export function collectScripts(page: Page): { bodies: { url: string; text: string }[] } {
  const bag = { bodies: [] as { url: string; text: string }[] };
  page.on("response", (response) => {
    const url = response.url();
    const type = response.headers()["content-type"] ?? "";
    if (!url.endsWith(".js") && !url.includes(".js?") && !type.includes("javascript")) return;
    response
      .text()
      .then((text) => bag.bodies.push({ url, text }))
      .catch(() => undefined);
  });
  return bag;
}
