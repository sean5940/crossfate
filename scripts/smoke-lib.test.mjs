import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import { EU_UK_COUNTRY_CODES as APP_EU_UK_COUNTRY_CODES } from "../apps/web/lib/geo/sale-region";
import { TEST_COUNTRY_HEADER as APP_TEST_COUNTRY_HEADER } from "../apps/web/lib/geo/access-country";
import {
  SMOKE_RUN_HEADER as APP_SMOKE_RUN_HEADER,
  SMOKE_RUN_ID_PATTERN,
  SMOKE_TOKEN_HEADER as APP_SMOKE_TOKEN_HEADER,
} from "../apps/web/server/smoke-marker/marker";
import {
  EU_UK_COUNTRY_CODES,
  PAY_BUTTON_SELECTORS,
  SMOKE_RUN_HEADER,
  SMOKE_TOKEN_HEADER,
  TEST_COUNTRY_HEADER,
  buildControlTargets,
  buildEuUkTargets,
  buildInjectedPayingTarget,
  checkEnFirstScreen,
  compareRedirects,
  countPayElements,
  detectPaymentMode,
  finishSmokeRun,
  formatSkipLine,
  formatSmokeRunStart,
  formatSmokeRunSummary,
  guardSmokeTarget,
  isLocalDevTarget,
  isSameOrigin,
  newSmokeRunId,
  paidStepPlan,
  parseSmokeArgs,
  resultIdFromUrl,
  runGuardedSmoke,
  skipResult,
  smokeBrowserContextOptions,
  smokeMarkerHeaders,
  stripSmokeHeadersForOrigin,
  summarizeResults,
  tallyEuUkObservations,
  underAgeProbeBirthDate,
  underAgeProbeMinAge,
} from "./smoke-lib.mjs";
import { ageOnKst } from "../apps/web/server/age-gate/age";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

// 픽스처는 판별 함수의 상수가 아니라 앱의 실제 문구와 소스에서 읽는다.
// 앱이 안내 문구나 입력 칸 id 를 바꾸면 smoke 를 돌리기 전에 이 테스트가 먼저 빨개진다.
const devNotice = JSON.parse(readFileSync(join(ROOT, "apps/web/i18n/ko/ui.json"), "utf8")).purchase.devNotice;
const checkoutSource = readFileSync(join(ROOT, "apps/web/components/premium/CheckoutForm.tsx"), "utf8");
const payerFieldIds = [...checkoutSource.matchAll(/id="(payer-[^"]+)"/g)].map((m) => m[1]);

const consentAndButton =
  '<label><input type="checkbox" name="consent"><span>안내를 확인했습니다</span></label><button type="submit">열기</button>';
const devFragment = `<section><p>${devNotice}</p>${consentAndButton}</section>`;
const payerInputs = payerFieldIds.map((id) => `<input id="${id}" type="text">`).join("");
const portoneFragment = `<section>${consentAndButton}${payerInputs}</section>`;

// 포트원 화면을 개발용으로, 개발용 화면을 포트원으로 잘못 읽으면 결제 단계를 엉뚱하게 건너뛰거나 돌린다.
describe("결제 화면 방식 판별", () => {
  it("개발용 안내 문단만 있으면 dev 가 나온다", () => {
    expect(detectPaymentMode(devFragment)).toBe("dev");
  });

  it("구매자 정보 입력 칸만 있으면 portone 이 나온다", () => {
    expect(detectPaymentMode(portoneFragment)).toBe("portone");
  });

  it("개발용 안내와 구매자 정보 입력 칸이 함께 있으면 unknown 이 나온다", () => {
    expect(detectPaymentMode(`${devFragment}${payerInputs}`)).toBe("unknown");
  });

  it("빈 문자열이면 unknown 이 나온다", () => {
    expect(detectPaymentMode("")).toBe("unknown");
  });
});

// 판별이 안 된 화면을 건너뛰면 앱 문구가 바뀐 것을 아무도 모르게 된다. 그래서 unknown 은 돌리고 실패를 남긴다.
describe("유료 단계 계획", () => {
  it("dev 면 단계를 돌리고 아무것도 남기지 않는다", () => {
    expect(paidStepPlan("dev")).toEqual({ run: true, record: null });
  });

  it("portone 이면 단계를 돌리지 않고 건너뜀을 남긴다", () => {
    expect(paidStepPlan("portone")).toEqual({ run: false, record: "skip" });
  });

  it("unknown 이면 단계를 건너뛰지 않고 실패를 남긴다", () => {
    expect(paidStepPlan("unknown")).toEqual({ run: true, record: "fail" });
  });
});

// 포트원 화면에서 단계를 건너뛰었다는 사실이 출력에 남아야 통과로 착각하지 않는다.
describe("건너뜀 안내 줄", () => {
  it("SKIP 표시로 시작하고 단계 이름과 사유가 담긴 한 줄이 나온다", () => {
    const line = formatSkipLine("유료 리포트", "결제창 방식 화면이라 건너뜀");
    expect(line).toMatch(/^\s*SKIP\s/);
    expect(line).toContain("유료 리포트");
    expect(line).toContain("결제창 방식 화면이라 건너뜀");
    expect(line).not.toContain("\n");
  });
});

// 건너뛴 단계를 실패로 세면 포트원 화면에서 연기 테스트가 늘 빨갛고, 분모에 넣으면 통과 개수가 부풀어 보인다.
describe("연기 테스트 합계", () => {
  const pass = (name) => ({ name, ok: true, detail: "" });
  const fail = (name) => ({ name, ok: false, detail: "" });

  it("건너뛴 단계가 없으면 N/N 통과 한 줄이고 종료 코드가 0 이다", () => {
    expect(summarizeResults([pass("a"), pass("b"), pass("c")])).toMatchObject({
      line: "3/3 통과",
      exitCode: 0,
    });
  });

  it("건너뛴 단계는 분모와 실패에서 빠지고 건너뜀 개수가 따로 붙는다", () => {
    const results = [pass("a"), pass("b"), skipResult("c", "결제창 방식 화면이라 건너뜀"), pass("d")];
    expect(summarizeResults(results)).toMatchObject({
      line: "3/3 통과, 1건 건너뜀",
      failed: 0,
      skipped: 1,
      exitCode: 0,
    });
  });

  it("실패가 하나라도 있으면 건너뜀이 있어도 종료 코드가 1 이다", () => {
    const results = [pass("a"), fail("b"), skipResult("c", "결제창 방식 화면이라 건너뜀")];
    expect(summarizeResults(results)).toMatchObject({
      line: "1/2 통과, 1건 건너뜀",
      failed: 1,
      exitCode: 1,
    });
  });
});

// .mjs 가 앱의 TS 를 import 할 수 없어 값을 옮겨 두었다. 앱 값이 바뀌면 이 셋이 먼저 빨개진다.
describe("앱에서 옮겨 온 값", () => {
  it("EU_UK_COUNTRY_CODES 가 sale-region.ts 의 38개와 같은 순서로 같다", () => {
    expect(APP_EU_UK_COUNTRY_CODES).toHaveLength(38);
    expect(EU_UK_COUNTRY_CODES).toEqual([...APP_EU_UK_COUNTRY_CODES]);
  });

  it("TEST_COUNTRY_HEADER 가 access-country.ts 값과 같다", () => {
    expect(TEST_COUNTRY_HEADER).toBe(APP_TEST_COUNTRY_HEADER);
  });

  it("결제 요소 선택자 두 개가 sale-screens.tsx payButtonCount 의 선택자 글자와 같다", () => {
    const source = readFileSync(join(ROOT, "apps/web/components/global-launch/__tests__/sale-screens.tsx"), "utf8");
    const body = source.match(/export function payButtonCount[\s\S]*?\n}\n/)?.[0] ?? "";
    const selectors = [...body.matchAll(/querySelectorAll\('([^']+)'\)/g)].map((m) => m[1]);
    expect(selectors).toEqual(PAY_BUTTON_SELECTORS);
  });
});

// 결제 버튼이 있는 HTML 은 위 선택자 두 개와 같은 속성으로 만든다.
const PAY_HTML = '<button data-ux-key="ux.open_to_unlock.04.pay_button">결제</button>';
const BUY_HTML = '<a data-ux-key="ux.result.02.buy_button">buy</a>';

describe("결제 요소 수 세기와 대상 목록", () => {
  it("EU 대상은 38개 × en·ko × 네 페이지 304건이고 대조는 8건이다", () => {
    const ids = { resultId: "r1", matchId: "m1" };
    expect(buildEuUkTargets(ids)).toHaveLength(304);
    expect(buildControlTargets(ids)).toHaveLength(8);
  });

  it("결제 화면 대상은 en·ko 모두 결제 폼이 든 결과·궁합 페이지이고 한국어 밖에서 404 인 /checkout 을 보지 않는다", () => {
    const ids = { resultId: "r1", matchId: "m1" };
    const targets = [...buildEuUkTargets(ids), ...buildControlTargets(ids)];
    const byPage = (page, locale) => targets.find((t) => t.page === page && t.locale === locale)?.path;

    expect(targets.some((t) => t.path.includes("/checkout"))).toBe(false);
    expect(byPage("luck-deep-checkout", "en")).toBe("/en/result/r1");
    expect(byPage("match-deep-checkout", "en")).toBe("/en/match/m1");
    expect(byPage("luck-deep-checkout", "ko")).toBe("/ko/result/r1");
  });

  it("두 선택자에 걸리는 요소를 합쳐 세고 없으면 0 이다", () => {
    expect(countPayElements(`${PAY_HTML}${BUY_HTML}${BUY_HTML}`)).toBe(3);
    expect(countPayElements('<p data-ux-key="ux.result.02.buy_note">x</p>')).toBe(0);
  });
});

describe("연기 테스트 인자", () => {
  const argv = (...rest) => ["node", "smoke.mjs", ...rest];

  it("인자가 위치 하나뿐이면 기존 모드 인자 그대로 읽는다", () => {
    expect(parseSmokeArgs(argv("http://localhost:3000"))).toEqual({ mode: "legacy", base: "http://localhost:3000" });
    expect(parseSmokeArgs(argv())).toEqual({ mode: "legacy", base: "http://localhost:4310" });
  });

  it("--base-url 이 없거나 모드가 둘이면 오류를 낸다", () => {
    expect(parseSmokeArgs(argv("--eu-uk"))).toHaveProperty("error");
    expect(parseSmokeArgs(argv("--base-url", "http://x", "--eu-uk", "--en-first-screen"))).toHaveProperty("error");
    expect(parseSmokeArgs(argv("--base-url", "http://x"))).toHaveProperty("error");
    expect(parseSmokeArgs(argv("--base-url", "http://x", "--eu-uk"))).toMatchObject({ mode: "eu-uk", base: "http://x" });
  });

  it("--inject-paying-page 는 값 없이 켜고 빼면 켜지지 않는다", () => {
    expect(parseSmokeArgs(argv("--base-url", "http://x", "--eu-uk", "--inject-paying-page"))).toMatchObject({
      mode: "eu-uk",
      injectPayingPage: true,
    });
    expect(parseSmokeArgs(argv("--base-url", "http://x", "--eu-uk"))).not.toHaveProperty("injectPayingPage");
  });

  it("일부러 넣은 결제 페이지는 EU 대상으로 세는 미국 en 결과 페이지다", () => {
    expect(buildInjectedPayingTarget({ resultId: "r1", matchId: "m1" })).toMatchObject({
      kind: "eu_uk",
      country: "US",
      locale: "en",
      path: "/en/result/r1",
    });
  });

  it("--age-gate-en 에 off 나 1~19 정수를 주면 그 값을 싣고 위치 인자는 기존 모드로 읽는다", () => {
    const base = "http://localhost:3000";
    expect(parseSmokeArgs(argv(base, "--age-gate-en", "off"))).toEqual({ mode: "legacy", base, ageGateEn: "off" });
    expect(parseSmokeArgs(argv("--age-gate-en", "13", base))).toEqual({ mode: "legacy", base, ageGateEn: 13 });
    expect(parseSmokeArgs(argv(base, "--age-gate-en", "1"))).toEqual({ mode: "legacy", base, ageGateEn: 1 });
    expect(parseSmokeArgs(argv(base, "--age-gate-en", "19"))).toEqual({ mode: "legacy", base, ageGateEn: 19 });
  });

  it("--age-gate-en 값이 0·20·abc 이거나 빠지면 오류를 낸다", () => {
    const base = "http://localhost:3000";
    expect(parseSmokeArgs(argv(base, "--age-gate-en", "0"))).toHaveProperty("error");
    expect(parseSmokeArgs(argv(base, "--age-gate-en", "20"))).toHaveProperty("error");
    expect(parseSmokeArgs(argv(base, "--age-gate-en", "abc"))).toHaveProperty("error");
    expect(parseSmokeArgs(argv(base, "--age-gate-en"))).toHaveProperty("error");
  });
});

describe("영어판 나이 거절 단계", () => {
  it("KST 로 2026-11-20 이면 그 날 자정 직후든 밤이든 13년 전 내일인 20131121 을 낸다", () => {
    const early = new Date("2026-11-20T00:30:00+09:00");
    const late = new Date("2026-11-20T23:59:00+09:00");
    expect(underAgeProbeBirthDate(early)).toBe("20131121");
    expect(underAgeProbeBirthDate(late)).toBe("20131121");
  });

  it("13년 전 내일이 달력에 없는 2월 29일이면 3월 1일을 내고 그 날짜는 오늘 만 12세다", () => {
    const now = new Date("2028-02-28T12:00:00+09:00");
    expect(underAgeProbeBirthDate(now)).toBe("20150301");
    expect(ageOnKst("2015-03-01", now)).toBe(12);
  });

  it("13년 전 내일이 윤년 2월 29일이면 그 날짜를 내고 그 날짜는 오늘 만 12세다", () => {
    const now = new Date("2029-02-28T12:00:00+09:00");
    expect(underAgeProbeBirthDate(now)).toBe("20160229");
    expect(ageOnKst("2016-02-29", now)).toBe(12);
  });

  it("기준 나이를 주지 않으면 13 이고 13 이상을 주면 그 값을 안내 글에서 찾을 숫자로 쓴다", () => {
    expect(underAgeProbeMinAge(undefined)).toBe(13);
    expect(underAgeProbeMinAge(13)).toBe(13);
    expect(underAgeProbeMinAge(16)).toBe(16);
  });

  it("기준 나이가 off 이거나 12 처럼 13 미만이면 만 12세 날짜가 거절되지 않아 null 이다", () => {
    expect(underAgeProbeMinAge("off")).toBeNull();
    expect(underAgeProbeMinAge(12)).toBeNull();
  });
});

describe("EU·영국 모드 집계", () => {
  const euObs = (payElements = 0, status = 200) => ({ kind: "eu_uk", country: "DE", locale: "en", page: "result", status, payElements });
  const controlObs = (payElements = 1) => ({ kind: "control", country: "US", locale: "en", page: "result", status: 200, payElements });

  it("EU 관측의 결제 요소 합이 0 이고 대조가 모두 1 이상이면 끝 두 줄이 0·true 이고 종료 코드 0 이다", () => {
    const tally = tallyEuUkObservations([euObs(), euObs(), controlObs(1), controlObs(2)]);
    expect(tally.tail).toEqual(["eu_uk_payment_window_opened=0", "control_payment_elements_ok=true"]);
    expect(tally.exitCode).toBe(0);
  });

  it("EU 관측 하나에 결제 요소가 1 이면 eu_uk_payment_window_opened=1 이고 종료 코드 1 이다", () => {
    const tally = tallyEuUkObservations([euObs(), euObs(countPayElements(PAY_HTML)), controlObs()]);
    expect(tally.tail[0]).toBe("eu_uk_payment_window_opened=1");
    expect(tally.exitCode).toBe(1);
  });

  it("대조 관측 하나가 결제 요소 0 이면 control_payment_elements_ok=false 이고 종료 코드 1 이다", () => {
    const tally = tallyEuUkObservations([euObs(), controlObs(1), controlObs(0)]);
    expect(tally.tail[1]).toBe("control_payment_elements_ok=false");
    expect(tally.exitCode).toBe(1);
  });

  it("EU 관측이 200 이 아니거나 요청 실패면 종료 코드 1 이다", () => {
    expect(tallyEuUkObservations([euObs(0, 404), controlObs()]).exitCode).toBe(1);
    expect(tallyEuUkObservations([euObs(0, null), controlObs()]).exitCode).toBe(1);
  });

  it("끝 두 줄은 tail 배열 마지막 두 줄이며 다른 글이 끼지 않는다", () => {
    const { tail } = tallyEuUkObservations([euObs(3), controlObs(0)]);
    expect(tail).toHaveLength(2);
    expect(tail[0]).toMatch(/^eu_uk_payment_window_opened=\d+$/);
    expect(tail[1]).toMatch(/^control_payment_elements_ok=(true|false)$/);
  });
});

describe("비파괴 확인 모드 판정", () => {
  it("로케일 없는 주소는 한국어가 그 자리에서 200 이고 영어가 /en 으로 이동해야 통과한다", () => {
    const ko = { status: 200, location: null };
    const en = { status: 307, location: "/en/birth" };
    expect(compareRedirects(ko, en)).toEqual({ ok: true });
    expect(compareRedirects({ status: 307, location: "/ko/birth" }, en).ok).toBe(false);
    expect(compareRedirects(ko, { status: 200, location: null }).ok).toBe(false);
    expect(compareRedirects(ko, { status: 307, location: "/ko/birth" }).ok).toBe(false);
  });

  it('en 첫 화면은 200 이고 html lang="en" 일 때만 통과한다', () => {
    expect(checkEnFirstScreen({ status: 200, html: '<!DOCTYPE html><html lang="en"><body></body></html>' }).ok).toBe(true);
    expect(checkEnFirstScreen({ status: 200, html: '<html lang="ko"><body></body></html>' }).ok).toBe(false);
    expect(checkEnFirstScreen({ status: 404, html: '<html lang="en"></html>' }).ok).toBe(false);
  });
});

// ---- 연기 테스트 표지 ----

const BASE = "https://smoke-target.test";
const TOKEN = "t".repeat(40);
const RUN_ID = "smoke-20261114T120000Z-a1b2c3";

describe("표지 헤더 이름", () => {
  it("헤더 이름 둘이 marker.ts 값과 같다", () => {
    expect(SMOKE_TOKEN_HEADER).toBe(APP_SMOKE_TOKEN_HEADER);
    expect(SMOKE_RUN_HEADER).toBe(APP_SMOKE_RUN_HEADER);
  });
});

describe("로컬 개발 주소 판정", () => {
  it("호스트 이름이 정확히 localhost 나 127.0.0.1 이면 true 이고 이름을 이어 붙인 주소는 false 다", () => {
    expect(isLocalDevTarget("http://localhost:8787")).toBe(true);
    expect(isLocalDevTarget("http://127.0.0.1:3000")).toBe(true);
    expect(isLocalDevTarget("http://localhost.evil.test")).toBe(false);
    expect(isLocalDevTarget("https://127.0.0.1.nip.io")).toBe(false);
    expect(isLocalDevTarget("http://192.168.0.10:3000")).toBe(false);
  });

  it("IPv6 로컬 주소와 주소가 아닌 글은 false 다", () => {
    expect(isLocalDevTarget("http://[::1]:3000")).toBe(false);
    expect(isLocalDevTarget("localhost")).toBe(false);
    expect(isLocalDevTarget("")).toBe(false);
  });
});

describe("실행 아이디", () => {
  it("UTC 로 바꾼 시각 뒤에 16진수 6자를 붙이고 서버가 받는 꼴에 맞는다", () => {
    const id = newSmokeRunId(new Date("2026-11-14T21:00:00+09:00"), "a1b2c3");
    expect(id).toBe(RUN_ID);
    expect(SMOKE_RUN_ID_PATTERN.test(id)).toBe(true);
  });

  it("초 아래 값이 있는 시각도 소수 초를 떼고 만든다", () => {
    expect(newSmokeRunId(new Date("2026-01-02T03:04:05.678Z"), "00ffaa")).toBe("smoke-20260102T030405Z-00ffaa");
  });

  it("randomHex 가 16진수 6자가 아니면 던진다", () => {
    for (const bad of ["a1b2c", "a1b2c3d", "zzzzzz", ""]) {
      expect(() => newSmokeRunId(new Date(0), bad), `randomHex ${JSON.stringify(bad)}`).toThrow();
    }
  });
});

describe("표지 헤더와 브라우저 문맥 인자", () => {
  it("토큰이 있으면 헤더 둘을 내고 null 이나 빈 문자열이면 빈 객체를 낸다", () => {
    expect(smokeMarkerHeaders(TOKEN, RUN_ID)).toEqual({ [SMOKE_TOKEN_HEADER]: TOKEN, [SMOKE_RUN_HEADER]: RUN_ID });
    expect(smokeMarkerHeaders(null, RUN_ID)).toEqual({});
    expect(smokeMarkerHeaders("", RUN_ID)).toEqual({});
  });

  it("문맥 인자는 extraHTTPHeaders 하나에 표지 헤더를 담고 토큰이 없으면 비워 둔다", () => {
    expect(smokeBrowserContextOptions(TOKEN, RUN_ID)).toEqual({
      extraHTTPHeaders: { "x-crossfate-smoke": "1", ...smokeMarkerHeaders(TOKEN, RUN_ID) },
    });
    expect(smokeBrowserContextOptions(null, RUN_ID)).toEqual({ extraHTTPHeaders: { "x-crossfate-smoke": "1" } });
  });
});

describe("외부 origin 요청의 표지 헤더", () => {
  const sent = { [SMOKE_TOKEN_HEADER]: TOKEN, [SMOKE_RUN_HEADER]: RUN_ID, accept: "text/css" };

  it("origin 이 같은 요청은 받은 헤더를 그대로 낸다", () => {
    expect(isSameOrigin(`${BASE}/result/r1?x=1`, BASE)).toBe(true);
    expect(stripSmokeHeadersForOrigin(`${BASE}/_next/static/a.js`, `${BASE}/birth`, sent)).toBe(sent);
  });

  it("호스트·포트·스킴이 다르거나 origin 이 없는 요청은 표지 헤더 둘만 빼고 나머지를 남긴다", () => {
    for (const url of [
      "https://fonts.example.com/a.css",
      "https://smoke-target.test:8443/a.js",
      "http://smoke-target.test/a.js",
      "https://smoke-target.test.evil.test/a.js",
      "data:text/plain,hello",
    ]) {
      expect(stripSmokeHeadersForOrigin(url, BASE, sent), url).toEqual({ accept: "text/css" });
    }
    expect(sent[SMOKE_TOKEN_HEADER]).toBe(TOKEN);
  });

  it("헤더 이름의 대소문자가 달라도 표지 헤더를 뺀다", () => {
    const mixed = { "X-Crossfate-Smoke-Token": TOKEN, "X-CROSSFATE-SMOKE-RUN": RUN_ID, "user-agent": "x" };
    expect(stripSmokeHeadersForOrigin("https://cdn.example.com/a.js", BASE, mixed)).toEqual({ "user-agent": "x" });
  });
});

describe("주소에서 결과 아이디 꺼내기", () => {
  it("로캘 앞마디와 질의·조각·끝 슬래시가 있어도 아이디를 꺼낸다", () => {
    expect(resultIdFromUrl(`${BASE}/result/r-smoke_1`)).toBe("r-smoke_1");
    expect(resultIdFromUrl(`${BASE}/en/result/r2?from=birth#top`)).toBe("r2");
    expect(resultIdFromUrl(`${BASE}/pt-BR/result/r3/`)).toBe("r3");
  });

  it("result 뒤에 경로가 더 붙었거나 결과 주소가 아니거나 주소로 읽히지 않으면 null 이다", () => {
    for (const url of [
      `${BASE}/result/r1/checkout`,
      `${BASE}/result/r1/deleted`,
      `${BASE}/birth`,
      `${BASE}/match/m1`,
      `${BASE}/result/`,
      `${BASE}/a/result/r1`,
      "/result/r1",
      "",
    ]) {
      expect(resultIdFromUrl(url), url).toBeNull();
    }
  });
});

describe("대상 막기", () => {
  it("원격 주소에 토큰이 null 이거나 빈 문자열이면 종료 코드 2 와 origin 이 든 줄로 막는다", () => {
    for (const token of [null, ""]) {
      expect(guardSmokeTarget({ baseUrl: `${BASE}/birth?x=1`, token })).toEqual({
        ok: false,
        exitCode: 2,
        line: `smoke_marker_token_missing base_url=${BASE}`,
      });
    }
  });

  it("토큰이 있으면 원격 주소도, 로컬 주소면 토큰이 없어도 막지 않는다", () => {
    expect(guardSmokeTarget({ baseUrl: BASE, token: TOKEN })).toEqual({ ok: true });
    expect(guardSmokeTarget({ baseUrl: "http://localhost:3000", token: null })).toEqual({ ok: true });
    expect(guardSmokeTarget({ baseUrl: "http://127.0.0.1:3000", token: "" })).toEqual({ ok: true });
  });
});

describe("실행 마무리", () => {
  // 확인 경로 요청을 모으고 정해 둔 답을 돌려주는 fetch 대역이다.
  const checkFetch = (answer) => {
    const calls = [];
    const send = async (url, init) => {
      calls.push({ url, init });
      return answer();
    };
    return { send, calls };
  };
  const jsonAnswer = (body, status = 200) => () =>
    new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });

  const finish = async (answer, overrides = {}) => {
    const double = checkFetch(answer);
    const logs = [];
    const result = await finishSmokeRun({
      baseUrl: BASE,
      token: TOKEN,
      runId: RUN_ID,
      resultIds: ["r1", "r2"],
      stepsExitCode: 0,
      fetch: double.send,
      log: (line) => logs.push(line),
      ...overrides,
    });
    return { result, calls: double.calls, logs };
  };

  it("표지 없는 결과가 남으면 종료 코드 1 이고 확인 요청 하나를 두 헤더와 아이디 목록으로 보낸다", async () => {
    const { result, calls } = await finish(jsonAnswer({ unmarked: ["r2"] }));
    expect(result.exitCode).toBe(1);
    expect(result.requests).toBe(1);
    expect(calls).toHaveLength(1);
    expect(calls[0].url).toBe(`${BASE}/api/smoke-markers/check`);
    expect(calls[0].init.method).toBe("POST");
    const headers = new Headers(calls[0].init.headers);
    expect(headers.get(SMOKE_TOKEN_HEADER)).toBe(TOKEN);
    expect(headers.get(SMOKE_RUN_HEADER)).toBe(RUN_ID);
    expect(headers.get("content-type")).toBe("application/json");
    expect(JSON.parse(calls[0].init.body)).toEqual({ resultIds: ["r1", "r2"] });
    expect(result.summary.unmarkedResultIds).toEqual(["r2"]);
  });

  it("표지 없는 결과가 없으면 종료 코드 0 이고 마지막 로그 줄이 요약 글자와 같다", async () => {
    const { result, logs } = await finish(jsonAnswer({ unmarked: [] }));
    expect(result.exitCode).toBe(0);
    expect(result.summary).toEqual({
      kind: "smoke_run_summary",
      runId: RUN_ID,
      baseUrl: BASE,
      resultIds: ["r1", "r2"],
      unmarkedResultIds: [],
      markerCheck: "ok",
    });
    expect(logs.at(-1)).toBe(formatSmokeRunSummary(result.summary));
  });

  it("확인 경로가 200 이 아니면 markerCheck 가 failed 이고 종료 코드 1 이다", async () => {
    const { result } = await finish(jsonAnswer({}, 404));
    expect(result.summary).toMatchObject({ markerCheck: "failed", unmarkedResultIds: null });
    expect(result.exitCode).toBe(1);
  });

  it("확인 요청이 네트워크 오류로 던지면 markerCheck 가 failed 이고 요약을 낸다", async () => {
    const { result, logs } = await finish(() => {
      throw new Error("연결 끊김");
    });
    expect(result.summary.markerCheck).toBe("failed");
    expect(result.exitCode).toBe(1);
    expect(logs).toEqual([formatSmokeRunSummary(result.summary)]);
  });

  it("200 인데 unmarked 가 문자열 배열이 아니면 markerCheck 가 failed 이다", async () => {
    for (const body of [{}, { unmarked: "r1" }, { unmarked: [1] }]) {
      const { result } = await finish(jsonAnswer(body));
      expect(result.summary.markerCheck, JSON.stringify(body)).toBe("failed");
      expect(result.exitCode).toBe(1);
    }
  });

  it("기존 단계가 실패했어도 확인을 하고 요약을 낸 뒤 종료 코드 1 이다", async () => {
    const { result, logs } = await finish(jsonAnswer({ unmarked: [] }), { stepsExitCode: 1 });
    expect(result.summary.markerCheck).toBe("ok");
    expect(result.exitCode).toBe(1);
    expect(logs).toHaveLength(1);
  });

  it("토큰이 있는데 결과 아이디가 0개면 요청 없이 failed 이고 종료 코드 1 이다", async () => {
    const { result, calls } = await finish(jsonAnswer({ unmarked: [] }), { resultIds: [] });
    expect(calls).toHaveLength(0);
    expect(result).toMatchObject({ exitCode: 1, requests: 0 });
    expect(result.summary).toMatchObject({ markerCheck: "failed", unmarkedResultIds: null, resultIds: [] });
  });

  it("확인 요청은 리다이렉트를 따르지 않고 3xx 면 failed 이다", async () => {
    const { result, calls } = await finish(async () => new Response(null, { status: 307 }));
    expect(calls).toHaveLength(1);
    expect(calls[0].init.redirect).toBe("manual");
    expect(result).toMatchObject({ exitCode: 1 });
    expect(result.summary.markerCheck).toBe("failed");
  });

  it("토큰이 없으면 요청 없이 skipped 이고 기존 단계가 실패했을 때만 종료 코드 1 이다", async () => {
    const quiet = await finish(jsonAnswer({ unmarked: [] }), { token: null });
    expect(quiet.calls).toHaveLength(0);
    expect(quiet.result).toMatchObject({ exitCode: 0, requests: 0 });
    expect(quiet.result.summary).toMatchObject({ markerCheck: "skipped", unmarkedResultIds: null });
    const failedSteps = await finish(jsonAnswer({ unmarked: [] }), { token: null, stepsExitCode: 1 });
    expect(failedSteps.result.exitCode).toBe(1);
  });

  it("새 인자 둘을 false 로 주면 인자 없이 부른 것과 요약 줄·종료 코드가 같다", async () => {
    for (const answer of [jsonAnswer({ unmarked: [] }), jsonAnswer({ unmarked: ["r2"] }), jsonAnswer({}, 404)]) {
      const plain = await finish(answer);
      const explicit = await finish(answer, { aborted: false, abortOnCheckFailure: false });
      expect(explicit.logs).toEqual(plain.logs);
      expect(explicit.result).toEqual(plain.result);
      expect("aborted" in plain.result.summary).toBe(false);
    }
  });

  it("흐름 실패(aborted)면 아이디가 있을 때 확인을 한 번 하고 중단 칸을 달며 종료 코드 1 이다", async () => {
    const { result, calls, logs } = await finish(jsonAnswer({ unmarked: [] }), { aborted: true });
    expect(calls).toHaveLength(1);
    expect(result).toMatchObject({ exitCode: 1, requests: 1 });
    expect(result.summary).toMatchObject({ markerCheck: "ok", unmarkedResultIds: [], aborted: true });
    expect(logs.at(-1)).toBe(formatSmokeRunSummary(result.summary));
  });

  it("흐름 실패(aborted)이고 아이디가 0개면 토큰이 있어도 요청 없이 skipped 다", async () => {
    const { result, calls } = await finish(jsonAnswer({ unmarked: [] }), { aborted: true, resultIds: [] });
    expect(calls).toHaveLength(0);
    expect(result).toMatchObject({ exitCode: 1, requests: 0 });
    expect(result.summary).toMatchObject({ markerCheck: "skipped", resultIds: [], aborted: true });
  });

  it("흐름 실패(aborted)이고 토큰이 없으면 요청 없이 skipped 이고 중단 칸을 단다", async () => {
    const { result, calls } = await finish(jsonAnswer({ unmarked: [] }), { aborted: true, token: null });
    expect(calls).toHaveLength(0);
    expect(result.exitCode).toBe(1);
    expect(result.summary).toMatchObject({ markerCheck: "skipped", aborted: true });
  });

  it("abortOnCheckFailure 는 끝 확인이 failed 일 때만 중단 칸을 단다", async () => {
    const failed = await finish(jsonAnswer({}, 404), { abortOnCheckFailure: true });
    expect(failed.result.summary.aborted).toBe(true);
    expect(failed.result.exitCode).toBe(1);
    const leaked = await finish(jsonAnswer({ unmarked: ["r2"] }), { abortOnCheckFailure: true });
    expect("aborted" in leaked.result.summary).toBe(false);
    const quiet = await finish(jsonAnswer({ unmarked: [] }), { abortOnCheckFailure: true, token: null });
    expect("aborted" in quiet.result.summary).toBe(false);
    expect(quiet.result.exitCode).toBe(0);
  });
});

describe("실행 요약과 시작 줄의 꼴", () => {
  const base = {
    kind: "smoke_run_summary",
    runId: RUN_ID,
    baseUrl: BASE,
    resultIds: ["r1"],
    unmarkedResultIds: null,
    markerCheck: "failed",
  };

  it("중단된 요약만 markerCheck 뒤에 aborted 칸을 붙이고 아니면 1증분 여섯 칸 줄이다", () => {
    expect(Object.keys(JSON.parse(formatSmokeRunSummary({ ...base, aborted: true })))).toEqual([
      "kind",
      "runId",
      "baseUrl",
      "resultIds",
      "unmarkedResultIds",
      "markerCheck",
      "aborted",
    ]);
    expect(formatSmokeRunSummary({ ...base, aborted: true }).endsWith(',"markerCheck":"failed","aborted":true}')).toBe(true);
    expect(formatSmokeRunSummary(base)).toBe(
      `{"kind":"smoke_run_summary","runId":"${RUN_ID}","baseUrl":"${BASE}","resultIds":["r1"],"unmarkedResultIds":null,"markerCheck":"failed"}`,
    );
  });

  it("시작 줄은 kind·runId·origin·UTC 시각 네 칸이다", () => {
    const line = formatSmokeRunStart({
      runId: RUN_ID,
      baseUrl: `${BASE}/birth?x=1`,
      startedAt: new Date("2026-11-15T21:00:00+09:00"),
    });
    expect(line).toBe(
      `{"kind":"smoke_run_start","runId":"${RUN_ID}","baseUrl":"${BASE}","startedAt":"2026-11-15T12:00:00.000Z"}`,
    );
  });
});

describe("연기 테스트 가드", () => {
  const okFetch = async () =>
    new Response(JSON.stringify({ unmarked: [] }), { status: 200, headers: { "content-type": "application/json" } });

  const guard = async (body, overrides = {}) => {
    const calls = [];
    const log = [];
    const logError = [];
    const send = overrides.fetch ?? okFetch;
    const res = await runGuardedSmoke({
      baseUrl: BASE,
      token: TOKEN,
      runId: RUN_ID,
      now: () => new Date("2026-11-15T21:00:00+09:00"),
      log: (line) => log.push(line),
      logError: (line) => logError.push(line),
      body,
      ...overrides,
      fetch: async (url, init) => {
        calls.push({ url, init });
        return send(url, init);
      },
    });
    return { res, log, logError, calls };
  };

  it("기록기는 같은 아이디를 한 번만 넣은 순서로 확인 경로에 넘긴다", async () => {
    const { res, calls } = await guard(async (recorder) => {
      recorder.addResultId("b");
      recorder.addResultId("a");
      recorder.addResultId("b");
      expect(recorder.resultIds()).toEqual(["b", "a"]);
      return 0;
    });
    expect(JSON.parse(calls[0].init.body)).toEqual({ resultIds: ["b", "a"] });
    expect(res.summary.resultIds).toEqual(["b", "a"]);
    expect(res.exitCode).toBe(0);
  });

  it("시작 줄은 body 를 부르기 전에 한 번 낸다", async () => {
    const seen = [];
    const log = [];
    await guard(
      async () => {
        seen.push(log.length);
        return 0;
      },
      { log: (line) => log.push(line) },
    );
    expect(seen).toEqual([1]);
    expect(JSON.parse(log[0]).kind).toBe("smoke_run_start");
    expect(log.filter((line) => line.includes('"smoke_run_start"'))).toHaveLength(1);
  });

  it("Error 가 아닌 값을 던져도 가드는 던지지 않고 error 사유와 첫 줄만 남긴다", async () => {
    const { res, logError } = await guard(async () => {
      throw "두 줄\n둘째 줄";
    });
    expect(res).toMatchObject({ exitCode: 1, aborted: true });
    expect(logError).toEqual(["smoke_run_aborted reason=error error=Error: 두 줄"]);
  });

  it("흐름이 통과해도 끝 확인이 실패하면 marker_check_failed 중단 요약이다", async () => {
    const { res, logError } = await guard(
      async (recorder) => {
        recorder.addResultId("r1");
        return 0;
      },
      { fetch: async () => new Response("{}", { status: 404 }) },
    );
    expect(res).toMatchObject({ exitCode: 1, aborted: true });
    expect(res.summary).toMatchObject({ markerCheck: "failed", aborted: true });
    expect(logError).toEqual(["smoke_run_aborted reason=marker_check_failed"]);
  });

  it("오류 이름은 던진 오류의 이름을 쓴다", async () => {
    const { logError } = await guard(async () => {
      throw new TypeError("page 없음");
    });
    expect(logError).toEqual(["smoke_run_aborted reason=error error=TypeError: page 없음"]);
  });

  it("토큰 없는 로컬 실행에서 흐름이 통과하면 중단 표시가 없고 0 으로 끝난다", async () => {
    const { res, logError, calls } = await guard(async (recorder) => {
      recorder.addResultId("r1");
      return 0;
    }, { token: null });
    expect(calls).toHaveLength(0);
    expect(res).toMatchObject({ exitCode: 0, aborted: false });
    expect(res.summary.markerCheck).toBe("skipped");
    expect(logError).toEqual([]);
  });

  it("토큰 없는 로컬 실행에서 단계가 실패하면 step_failed 중단 요약이다", async () => {
    const { res, logError } = await guard(async () => 1, { token: null });
    expect(res).toMatchObject({ exitCode: 1, aborted: true });
    expect(res.summary).toMatchObject({ markerCheck: "skipped", aborted: true });
    expect(logError).toEqual(["smoke_run_aborted reason=step_failed"]);
  });
});
