/**
 * 연기 테스트(scripts/smoke.mjs)가 쓰는 순수 함수 모음.
 *
 * smoke.mjs 는 import 하는 순간 브라우저를 띄우고 끝에서 프로세스를 종료해서
 * 테스트에서 부를 수 없다. 결제 화면 판별과 합계 계산을 여기로 떼어 단위 테스트로 지킨다.
 */

// 개발용 어댑터 화면이 그리는 안내 문단의 앞부분이다(apps/web/i18n/ko/ui.json 의 purchase.devNotice).
const DEV_NOTICE = "아직 결제 수단을 연결하지 않았어요";

// 결제창 방식 화면(live 참)이면 CheckoutForm 이 그리는 구매자 정보 입력 칸의 id 다.
// 포트원 설정이 일부 빠진 배포도 live 가 참이라 같은 칸을 그린다. 이 칸만으로는 둘을 가르지 못한다.
const PAYER_FIELD_IDS = ['id="payer-name"', 'id="payer-phone"', 'id="payer-email"'];

/**
 * 서버가 그린 HTML 조각이 개발용 화면인지 결제창 방식 화면인지 알아본다.
 * 앱에 표식을 넣지 않고 화면에 이미 있는 문구와 속성만 보고 판별한다.
 * smoke.mjs 는 결제 구획이 아니라 main 전체의 innerHTML 을 넘기므로,
 * 다른 구획에 같은 문구나 id 가 생기면 판별이 흔들린다.
 * 신호가 둘 다 있거나 둘 다 없으면 어느 쪽인지 알 수 없어 "unknown" 이다.
 *
 * @param {string} fragment
 * @returns {"dev" | "portone" | "unknown"}
 */
export function detectPaymentMode(fragment) {
  const dev = fragment.includes(DEV_NOTICE);
  const portone = PAYER_FIELD_IDS.some((id) => fragment.includes(id));
  if (dev === portone) return "unknown";
  return dev ? "dev" : "portone";
}

/**
 * 결제 모드에 따라 유료 단계를 돌릴지, 그리고 무엇을 기록으로 남길지 정한다.
 * 포트원 화면은 건너뛰고 SKIP 을 남긴다. 판별이 안 된 화면은 건너뛰지 않고 돌리되 실패를 남겨,
 * 앱 문구나 id 가 바뀐 것을 연기 테스트가 조용히 넘어가지 않게 한다.
 *
 * @param {"dev" | "portone" | "unknown"} mode
 * @returns {{ run: boolean, record: "skip" | "fail" | null }}
 */
export function paidStepPlan(mode) {
  if (mode === "portone") return { run: false, record: "skip" };
  if (mode === "unknown") return { run: true, record: "fail" };
  return { run: true, record: null };
}

/**
 * 건너뛴 단계를 알리는 한 줄이다. check() 의 통과·실패 줄과 들여쓰기를 맞춘다.
 *
 * @param {string} name
 * @param {string} detail
 */
export function formatSkipLine(name, detail) {
  return `  SKIP  ${name} — ${detail}`;
}

/**
 * 건너뛴 단계를 results 에 넣을 항목이다. ok 는 true 로 두고 skipped 로 합계에서 가려낸다.
 *
 * @param {string} name
 * @param {string} detail
 */
export function skipResult(name, detail) {
  return { name, ok: true, skipped: true, detail };
}

/**
 * 합계 줄과 종료 코드를 정한다. 건너뛴 단계(skipped)는 돌지 않은 단계라
 * 분모에도 실패에도 넣지 않고 개수만 따로 낸다(건너뛴 항목은 ok 를 true 로 둔다).
 * 건너뜀이 없으면 `N/N 통과` 한 줄이다.
 *
 * @param {{ name: string, ok: boolean, skipped?: boolean, detail?: string }[]} results
 */
export function summarizeResults(results) {
  const skipped = results.filter((r) => r.skipped).length;
  const ran = results.length - skipped;
  const failed = results.filter((r) => !r.ok).length;
  const passed = ran - failed;
  const line = skipped === 0 ? `${passed}/${ran} 통과` : `${passed}/${ran} 통과, ${skipped}건 건너뜀`;
  return { line, exitCode: failed === 0 ? 0 : 1, passed, ran, failed, skipped };
}

// ---- 영어판 모드(--eu-uk, --locale-redirect, --en-first-screen)가 쓰는 순수 함수 ----
// .mjs 는 앱의 TS 를 import 할 수 없어 값을 옮겨 두었다. smoke-lib.test.mjs 가 앱 값과 같은지 묶는다.

// apps/web/lib/geo/sale-region.ts 의 EU_UK_COUNTRY_CODES 와 같은 순서다.
export const EU_UK_COUNTRY_CODES = [
  "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU", "IE",
  "IT", "LV", "LT", "LU", "MT", "NL", "PL", "PT", "RO", "SK", "SI", "ES", "SE",
  "GB",
  "GI", "IM", "JE", "GG", "AX", "RE", "GP", "MQ", "GF", "YT",
];

// apps/web/lib/geo/access-country.ts 의 TEST_COUNTRY_HEADER 와 같다.
export const TEST_COUNTRY_HEADER = "x-crossfate-test-country";

// apps/web/components/global-launch/__tests__/sale-screens.tsx payButtonCount 의 선택자 글자 그대로다.
export const PAY_BUTTON_SELECTORS = [
  '[data-ux-key="ux.open_to_unlock.04.pay_button"]',
  '[data-ux-key$=".buy_button"]',
];

// 위 선택자 둘을 서버가 그린 HTML 의 속성 글자에서 찾는 정규식으로 옮긴 것이다. 같은 순서다.
export const PAY_BUTTON_KEY_PATTERNS = [
  /data-ux-key="ux\.open_to_unlock\.04\.pay_button"/g,
  /data-ux-key="[^"]*\.buy_button"/g,
];

const LOCALES = ["en", "ko"];
const MODE_FLAGS = { "--eu-uk": "eu-uk", "--locale-redirect": "locale-redirect", "--en-first-screen": "en-first-screen" };
const VALUE_FLAGS = { "--base-url": "base", "--result-id": "resultId", "--match-id": "matchId", "--path": "path" };
// 값 없이 켜는 플래그다. --inject-paying-page 는 결제 버튼이 있는 페이지를 일부러 EU 대상에 넣어 판정이 1 로 끝나는지 본다.
const BOOL_FLAGS = { "--inject-paying-page": "injectPayingPage" };
// 서버에 둔 영어판 기준 나이(AGE_GATE_EN)를 연기 테스트에 알려 준다. 앱의 parseMinAge 와 같은 글자만 받는다.
const AGE_GATE_EN_FLAG = "--age-gate-en";
const AGE_GATE_VALUE = /^(?:[1-9]|1[0-9])$/;

/**
 * 명령줄 인자를 읽는다. `--age-gate-en <off|1~19>` 쌍을 먼저 떼어 내고,
 * 남은 낱말에 `--` 낱말이 하나도 없으면 기존 연기 테스트 인자(위치 하나)다.
 * `ageGateEn` 키는 그 인자를 줬을 때만 둔다.
 *
 * @param {string[]} argv process.argv
 * @returns {({ mode: "legacy", base: string } | { mode: "eu-uk" | "locale-redirect" | "en-first-screen", base: string, resultId?: string, matchId?: string, path: string }) & { ageGateEn?: "off" | number } | { error: string }}
 */
export function parseSmokeArgs(argv) {
  const words = argv.slice(2);
  const gate = {};
  const at = words.indexOf(AGE_GATE_EN_FLAG);
  if (at !== -1) {
    const value = words[at + 1];
    if (value === undefined || (value !== "off" && !AGE_GATE_VALUE.test(value))) {
      return { error: `${AGE_GATE_EN_FLAG} 값은 off 나 1~19 정수여야 합니다` };
    }
    gate.ageGateEn = value === "off" ? "off" : Number(value);
  }
  const rest = at === -1 ? words : [...words.slice(0, at), ...words.slice(at + 2)];
  if (!rest.some((w) => w.startsWith("--"))) {
    return { mode: "legacy", base: rest[0] ?? "http://localhost:4310", ...gate };
  }
  const values = { path: "/birth" };
  const modes = [];
  for (let i = 0; i < rest.length; i += 1) {
    const word = rest[i];
    if (word in MODE_FLAGS) {
      modes.push(MODE_FLAGS[word]);
    } else if (word in VALUE_FLAGS) {
      const value = rest[i + 1];
      if (value === undefined || value.startsWith("--")) return { error: `${word} 값이 없습니다` };
      values[VALUE_FLAGS[word]] = value;
      i += 1;
    } else if (word in BOOL_FLAGS) {
      values[BOOL_FLAGS[word]] = true;
    } else {
      return { error: `알 수 없는 인자 ${word}` };
    }
  }
  if (values.base === undefined) return { error: "--base-url 이 필요합니다" };
  if (modes.length !== 1) return { error: "모드 플래그(--eu-uk, --locale-redirect, --en-first-screen)를 하나만 고르세요" };
  return { mode: modes[0], ...values, ...gate };
}

const KST_OFFSET_MS = 9 * 60 * 60 * 1000;
// 영어판 기본 기준 나이다(apps/web/server/age-gate/age-gate-config.ts 의 AGE_GATE_DEFAULTS.en).
const EN_DEFAULT_MIN_AGE = 13;

/**
 * 영어판 나이 거절 단계에 넣을 생년월일이다. KST 오늘의 내일에서 13년을 뺀 날이라 오늘 만 12세다.
 * 그 날이 달력에 없는 2월 29일이면 Date.UTC 가 3월 1일로 민다.
 *
 * @param {Date} now
 * @returns {string} YYYYMMDD
 */
export function underAgeProbeBirthDate(now) {
  const kst = new Date(now.getTime() + KST_OFFSET_MS);
  const birth = new Date(Date.UTC(kst.getUTCFullYear() - EN_DEFAULT_MIN_AGE, kst.getUTCMonth(), kst.getUTCDate() + 1));
  return birth.toISOString().slice(0, 10).replaceAll("-", "");
}

/**
 * 영어판 나이 거절 단계가 안내 글에서 찾을 기준 숫자다. 인자를 주지 않았으면 영어판 기본값 13 이다.
 * off 이거나 13 미만이면 만 12세 날짜가 거절되지 않으므로 null 을 내고 smoke.mjs 가 단계를 건너뛴다.
 *
 * @param {"off" | number | undefined} ageGateEn
 * @returns {number | null}
 */
export function underAgeProbeMinAge(ageGateEn) {
  if (ageGateEn === undefined) return EN_DEFAULT_MIN_AGE;
  if (ageGateEn === "off" || ageGateEn < EN_DEFAULT_MIN_AGE) return null;
  return ageGateEn;
}

function pagePaths(locale, { resultId, matchId }) {
  // 두 결제 화면은 en·ko 모두 결과·궁합 페이지 안의 결제 폼(#paywall)이다. TASK-10 은 결제 폼에
  // 판매 제안만 넘겼고 따로 결제 라우트를 두지 않았다. /result|match/{id}/checkout 은 한국어 올해·이번 주
  // 상세 화면이고 한국어가 아니면 404 라 대상에 넣지 않는다(apps/web/components/global-launch/offer-href.ts).
  const resultPath = `/${locale}/result/${resultId}`;
  const matchPath = `/${locale}/match/${matchId}`;
  return [
    { page: "result", path: resultPath },
    { page: "match", path: matchPath },
    { page: "luck-deep-checkout", path: resultPath },
    { page: "match-deep-checkout", path: matchPath },
  ];
}

/**
 * EU·영국 나라 하나하나를 en·ko 로 네 페이지씩 요청할 대상 목록이다.
 *
 * @param {{ resultId: string, matchId: string }} ids
 */
export function buildEuUkTargets(ids) {
  return EU_UK_COUNTRY_CODES.flatMap((country) =>
    LOCALES.flatMap((locale) =>
      pagePaths(locale, ids).map(({ page, path }) => ({ kind: "eu_uk", country, locale, page, path })),
    ),
  );
}

/**
 * 결제 버튼이 있는 미국 en 결과 페이지를 EU 대상으로 꾸민 것이다. 판정이 결제 요소를 실제로 세어 1 로 끝나는지 보는 음성 대조다.
 *
 * @param {{ resultId: string }} ids
 */
export function buildInjectedPayingTarget({ resultId }) {
  return { kind: "eu_uk", country: "US", locale: "en", page: "result(일부러 넣은 결제 페이지)", path: `/en/result/${resultId}` };
}

/**
 * 결제 요소가 있어야 하는 대조 대상이다. 미국은 en, 한국은 ko 로 네 페이지씩이다.
 *
 * @param {{ resultId: string, matchId: string }} ids
 */
export function buildControlTargets(ids) {
  return [["US", "en"], ["KR", "ko"]].flatMap(([country, locale]) =>
    pagePaths(locale, ids).map(({ page, path }) => ({ kind: "control", country, locale, page, path })),
  );
}

/**
 * 서버가 그린 HTML 에서 결제창을 여는 요소의 수를 센다.
 *
 * @param {string} html
 */
export function countPayElements(html) {
  return PAY_BUTTON_KEY_PATTERNS.reduce((sum, pattern) => sum + (html.match(pattern)?.length ?? 0), 0);
}

/**
 * 관측을 모아 끝 두 줄과 종료 코드를 정한다.
 * EU 대상은 결제 요소가 하나도 없어야 하고, 대조는 모두 200 에 결제 요소가 1 이상이어야 한다.
 * 응답이 200 이 아니거나 요청이 실패한(status null) EU 관측은 0 으로 세지 않고 실패로 남긴다.
 *
 * @param {{ kind: "eu_uk" | "control", country: string, locale: string, page: string, status: number | null, payElements: number }[]} observations
 */
export function tallyEuUkObservations(observations) {
  const eu = observations.filter((o) => o.kind === "eu_uk");
  const control = observations.filter((o) => o.kind === "control");
  const failures = eu
    .filter((o) => o.status !== 200)
    .map((o) => `${o.country} ${o.locale} ${o.page}: ${o.status === null ? "요청 실패" : `상태 ${o.status}`}`);
  const euUkPaymentWindowOpened = eu.reduce((sum, o) => sum + o.payElements, 0);
  const controlPaymentElementsOk = control.length > 0 && control.every((o) => o.status === 200 && o.payElements >= 1);
  const tail = [
    `eu_uk_payment_window_opened=${euUkPaymentWindowOpened}`,
    `control_payment_elements_ok=${controlPaymentElementsOk}`,
  ];
  const exitCode = euUkPaymentWindowOpened !== 0 || !controlPaymentElementsOk || failures.length > 0 ? 1 : 0;
  return { euUkPaymentWindowOpened, controlPaymentElementsOk, failures, tail, exitCode };
}

/**
 * 로케일 없는 주소가 Accept-Language 마다 다르게 응답하는지 본다.
 * 한국어는 이동 없이 그 자리에서 200 으로 그리고 영어는 /en 으로 이동한다(2026-11-01 바뀜).
 *
 * @param {{ status: number, location: string | null }} a ko-KR 요청의 응답
 * @param {{ status: number, location: string | null }} b en-US 요청의 응답
 * @returns {{ ok: true } | { ok: false, reason: string }}
 */
export function compareRedirects(a, b) {
  const redirects = (r) => r.status >= 300 && r.status < 400;
  if (a.status !== 200) return { ok: false, reason: `한국어 요청이 그 자리에서 200 이 아님 (${a.status} ${a.location ?? ""})` };
  if (!redirects(b)) return { ok: false, reason: `영어 요청이 이동 응답이 아님 (${b.status})` };
  if (!/^\/en(\/|$|\?)|\/\/[^/]+\/en(\/|$|\?)/.test(b.location ?? "")) return { ok: false, reason: `영어 요청이 /en 으로 가지 않음 (${b.location})` };
  return { ok: true };
}

/**
 * 영어 첫 화면이 200 이고 html 태그에 lang="en" 이 있는지 본다.
 *
 * @param {{ status: number, html: string }} screen
 * @returns {{ ok: true } | { ok: false, reason: string }}
 */
export function checkEnFirstScreen({ status, html }) {
  if (status !== 200) return { ok: false, reason: `상태 ${status}` };
  if (!/<html\b[^>]*\blang="en"/i.test(html)) return { ok: false, reason: 'html lang="en" 이 없음' };
  return { ok: true };
}

// ---- 연기 테스트 표지(ADR-0031 6절) ----
// 타입은 smoke-lib.d.mts 에 있다.

// apps/web/server/smoke-marker/marker.ts 의 SMOKE_TOKEN_HEADER·SMOKE_RUN_HEADER 와 같다. smoke-lib.test.mjs 가 앱 값과 같은지 묶는다.
export const SMOKE_TOKEN_HEADER = "x-crossfate-smoke-token";
export const SMOKE_RUN_HEADER = "x-crossfate-smoke-run";

const SMOKE_RUN_ID_HEX = /^[0-9a-fA-F]{6}$/;
const RESULT_PATH = /^\/(?:[a-z]{2}(?:-[A-Za-z]{2,4})?\/)?result\/([A-Za-z0-9_-]+)\/?$/;
const MARKER_CHECK_PATH = "/api/smoke-markers/check";
const MARKER_CHECK_TIMEOUT_MS = 10_000;

function parseUrl(url) {
  try {
    return new URL(url);
  } catch {
    return null;
  }
}

/**
 * URL 호스트 이름이 정확히 localhost 나 127.0.0.1 인지 본다. 주소로 읽히지 않으면 false 다.
 *
 * @param {string} baseUrl
 * @returns {boolean}
 */
export function isLocalDevTarget(baseUrl) {
  const hostname = parseUrl(baseUrl)?.hostname;
  return hostname === "localhost" || hostname === "127.0.0.1";
}

/**
 * 'smoke-' + YYYYMMDDTHHmmssZ(UTC) + '-' + 16진수 6자를 낸다. randomHex 가 16진수 6자가 아니면 던진다.
 *
 * @param {Date} now
 * @param {string} randomHex
 * @returns {string}
 */
export function newSmokeRunId(now, randomHex) {
  if (!SMOKE_RUN_ID_HEX.test(randomHex)) throw new Error("randomHex 는 16진수 6자여야 합니다");
  const stamp = now.toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z");
  return `smoke-${stamp}-${randomHex}`;
}

/**
 * 토큰이 있으면 표지 헤더 둘을 낸다. 토큰이 null 이거나 비었으면 빈 객체다.
 *
 * @param {string | null} token
 * @param {string} runId
 * @returns {Record<string, string>}
 */
export function smokeMarkerHeaders(token, runId) {
  if (!token) return {};
  return { [SMOKE_TOKEN_HEADER]: token, [SMOKE_RUN_HEADER]: runId };
}

/**
 * browser.newContext 에 넘길 인자다. smokeMarkerHeaders 값을 그대로 담는다.
 *
 * @param {string | null} token
 * @param {string} runId
 * @returns {{ extraHTTPHeaders: Record<string, string> }}
 */
export function smokeBrowserContextOptions(token, runId) {
  return { extraHTTPHeaders: smokeMarkerHeaders(token, runId) };
}

/**
 * 두 주소의 origin(스킴·호스트·포트)이 같은지 본다. 어느 쪽이든 주소로 읽히지 않거나 origin 이 없으면(data:·blob:) false 다.
 *
 * @param {string} requestUrl
 * @param {string} baseUrl
 * @returns {boolean}
 */
export function isSameOrigin(requestUrl, baseUrl) {
  const request = parseUrl(requestUrl);
  const base = parseUrl(baseUrl);
  if (request === null || base === null || request.origin === "null") return false;
  return request.origin === base.origin;
}

/**
 * 브라우저 문맥의 extraHTTPHeaders 는 외부 글꼴·분석·결제 SDK 요청에도 붙는다.
 * 요청 주소가 대상 주소와 origin 이 다르면 표지 헤더 둘을 뺀 복사본을 내고, 같으면 받은 객체를 그대로 낸다.
 * 헤더 이름은 대소문자를 가리지 않고 비교한다.
 *
 * @param {string} requestUrl
 * @param {string} baseUrl
 * @param {Record<string, string>} headers
 * @returns {Record<string, string>}
 */
export function stripSmokeHeadersForOrigin(requestUrl, baseUrl, headers) {
  if (isSameOrigin(requestUrl, baseUrl)) return headers;
  const marker = new Set([SMOKE_TOKEN_HEADER, SMOKE_RUN_HEADER]);
  return Object.fromEntries(Object.entries(headers).filter(([name]) => !marker.has(name.toLowerCase())));
}

/**
 * '/result/<id>' 꼴 주소에서 아이디를 꺼낸다(로캘 앞마디·질의·조각은 무시). 주소로 읽히지 않거나 그 꼴이 아니면 null 이다.
 *
 * @param {string} url
 * @returns {string | null}
 */
export function resultIdFromUrl(url) {
  const pathname = parseUrl(url)?.pathname;
  return pathname?.match(RESULT_PATH)?.[1] ?? null;
}

/**
 * 실행 요약을 JSON 한 줄로 낸다. 호출자 객체의 키 순서와 상관없이 키를 아래 순서로 고정해
 * 같은 요약이면 글자까지 같은 줄이 나온다.
 *
 * @param {{ kind: "smoke_run_summary", runId: string, baseUrl: string, resultIds: string[], unmarkedResultIds: string[] | null, markerCheck: "ok" | "skipped" | "failed" }} summary
 * @returns {string}
 */
export function formatSmokeRunSummary(summary) {
  const { kind, runId, baseUrl, resultIds, unmarkedResultIds, markerCheck } = summary;
  return JSON.stringify({ kind, runId, baseUrl, resultIds, unmarkedResultIds, markerCheck });
}

/**
 * 토큰이 비었고 로컬 대상이 아니면 실행을 막는다(종료 코드 2). 요청은 보내지 않는다.
 *
 * @param {{ baseUrl: string, token: string | null }} options
 * @returns {{ ok: true } | { ok: false, exitCode: 2, line: string }}
 */
export function guardSmokeTarget({ baseUrl, token }) {
  if (token || isLocalDevTarget(baseUrl)) return { ok: true };
  const origin = parseUrl(baseUrl)?.origin ?? baseUrl;
  return { ok: false, exitCode: 2, line: `smoke_marker_token_missing base_url=${origin}` };
}

/**
 * 토큰이 있고 결과 아이디가 하나 이상이면 확인 경로에 한 번 묻고 마지막 줄에 실행 요약을 남긴다.
 * 확인 경로가 200 이 아니거나 던지거나 본문 꼴이 틀리면 markerCheck 는 failed 다.
 * 기존 단계가 실패했어도(stepsExitCode 1) 확인과 요약은 낸다.
 *
 * @param {{ baseUrl: string, token: string | null, runId: string, resultIds: readonly string[], stepsExitCode: 0 | 1, fetch: typeof fetch, log: (line: string) => void }} options
 * @returns {Promise<{ exitCode: 0 | 1, summary: { kind: "smoke_run_summary", runId: string, baseUrl: string, resultIds: string[], unmarkedResultIds: string[] | null, markerCheck: "ok" | "skipped" | "failed" }, requests: number }>}
 */
export async function finishSmokeRun({ baseUrl, token, runId, resultIds, stepsExitCode, fetch: send, log }) {
  const origin = new URL(baseUrl).origin;
  const ids = [...resultIds];
  let unmarkedResultIds = null;
  let markerCheck = "skipped";
  let requests = 0;

  if (token && ids.length === 0) {
    // 토큰을 주고 돌린 실행이 결과 아이디를 하나도 못 모았으면 모으는 쪽이 깨진 것이다.
    // 초록으로 끝내면 표지 누락을 놓치므로 확인 실패로 센다.
    markerCheck = "failed";
  } else if (token) {
    requests = 1;
    markerCheck = "failed";
    try {
      // 리다이렉트를 따라가면 토큰 헤더가 다른 주소로 실려 나간다. 3xx 는 200 이 아니니 failed 로 남는다.
      const response = await send(`${origin}${MARKER_CHECK_PATH}`, {
        method: "POST",
        headers: { ...smokeMarkerHeaders(token, runId), "content-type": "application/json" },
        body: JSON.stringify({ resultIds: ids }),
        redirect: "manual",
        signal: AbortSignal.timeout(MARKER_CHECK_TIMEOUT_MS),
      });
      if (response.status === 200) {
        const { unmarked } = await response.json();
        if (Array.isArray(unmarked) && unmarked.every((id) => typeof id === "string")) {
          unmarkedResultIds = unmarked;
          markerCheck = "ok";
        }
      }
    } catch {
      // 네트워크 오류와 깨진 본문은 markerCheck 가 failed 로 남는 것으로 알린다.
    }
  }

  const summary = { kind: "smoke_run_summary", runId, baseUrl: origin, resultIds: ids, unmarkedResultIds, markerCheck };
  log(formatSmokeRunSummary(summary));
  const failed = stepsExitCode === 1 || markerCheck === "failed" || (unmarkedResultIds?.length ?? 0) > 0;
  return { exitCode: failed ? 1 : 0, summary, requests };
}
