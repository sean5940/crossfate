import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import { EU_UK_COUNTRY_CODES as APP_EU_UK_COUNTRY_CODES } from "../apps/web/lib/geo/sale-region";
import { TEST_COUNTRY_HEADER as APP_TEST_COUNTRY_HEADER } from "../apps/web/lib/geo/access-country";
import {
  EU_UK_COUNTRY_CODES,
  PAY_BUTTON_SELECTORS,
  TEST_COUNTRY_HEADER,
  buildControlTargets,
  buildEuUkTargets,
  buildInjectedPayingTarget,
  checkEnFirstScreen,
  compareRedirects,
  countPayElements,
  detectPaymentMode,
  formatSkipLine,
  paidStepPlan,
  parseSmokeArgs,
  skipResult,
  summarizeResults,
  tallyEuUkObservations,
} from "./smoke-lib.mjs";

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
