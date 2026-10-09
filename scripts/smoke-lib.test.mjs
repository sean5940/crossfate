import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import { detectPaymentMode, formatSkipLine, paidStepPlan, skipResult, summarizeResults } from "./smoke-lib.mjs";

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
