// @vitest-environment node
/**
 * 월 미열람 비율 계산이 배포 시각 뒤에 결제가 확인된 행만 세고 168시간 경계를 정확히 지키는지 본다.
 * 계산과 출력은 구매 시각 행(PurchaseTimes)만 받는 순수 함수라 저장소나 모듈 대체가 필요 없다.
 */

import { expect, it } from "vitest";

import { MIN_DENOMINATOR, UNOPENED_WINDOW_MS, computeUnopenedRate, formatUnopenedRate } from "@/server/metrics/unopened-rate";
import type { PurchaseTimes } from "@/server/purchases/purchase-store";
import { IsoOffsetError, parseIsoWithOffset } from "@/server/time";

import { describeError, found, jsonLine, settle } from "./support/assert-helpers";
import { backfilledRow, makePurchaseTimes } from "./support/purchase-rows";
import { C, plus } from "./support/times";

process.env.TZ = "UTC";

const DEPLOYED_TEXT = "2026-11-01T10:00:00+09:00";
const MEASURED_TEXT = "2026-12-01T00:00:00+09:00";
const NO_OFFSET_TEXT = "2026-12-01T00:00:00";
const D = new Date(DEPLOYED_TEXT);
const M = new Date(MEASURED_TEXT);

/** 결제를 확인하고 `hours` 시간 뒤에 연 행이다. */
function openedAfter(confirmedAt: Date, hours: number): PurchaseTimes {
  return makePurchaseTimes({ paymentConfirmedAt: confirmedAt, openedAt: plus(confirmedAt, { hours }) });
}

/** 결제를 확인했고 열지 않은 행이다. */
function neverOpened(confirmedAt: Date, overrides: Partial<PurchaseTimes> = {}): PurchaseTimes {
  return makePurchaseTimes({ paymentConfirmedAt: confirmedAt, ...overrides });
}

/** 사람이 읽는 줄이다. 끝의 JSON 한 줄은 뺀다. */
function readable(lines: readonly string[]): string {
  return lines.slice(0, -1).join("\n");
}

function expectJsonLastLine(lines: readonly string[]): void {
  jsonLine(lines);
  expect(lines[lines.length - 1] ?? "", "끝의 JSON 은 줄바꿈 없는 한 줄이어야 한다").not.toContain("\n");
}

/** 날짜 글자와 헷갈리지 않게 앞뒤가 숫자가 아닌 `n` 만 찾는다. 소수점 아래 0 은 허용한다. */
function hasNumber(text: string, n: number): boolean {
  return new RegExp(`(^|\\D)${n}(\\.0+)?(\\D|$)`).test(text);
}

/** 운영 도구가 인자를 읽는 방식 그대로 `parseIsoWithOffset` 으로 읽는다. 던지면 assertion 실패다. */
async function readOffsetTime(raw: string): Promise<Date> {
  const result = await settle(() => parseIsoWithOffset(raw));
  return found(result.ok ? result.value : null, `parseIsoWithOffset(${raw}) 가 던졌다: ${result.ok ? "" : describeError(result.error)}`);
}

/** 분모 25행에 배포 전 채움 3행을 더한 28행이다. 미열람 `unopened` 행 가운데 2행은 200시간 뒤에 연 행이다. */
function monthRows(unopened: number): PurchaseTimes[] {
  const confirmedAt = (i: number) => plus(C, { minutes: i });
  const openedLate = [0, 1].map((i) => openedAfter(confirmedAt(i), 200));
  const notOpened = Array.from({ length: unopened - 2 }, (_, i) => neverOpened(confirmedAt(2 + i)));
  const openedInWindow = Array.from({ length: 25 - unopened }, (_, i) => openedAfter(confirmedAt(10 + i), 1 + i));
  // 결제 확인이 D 3일 앞 10일 앞 20일 앞이고 열람 시각이 D 인 행이다 (뒤 둘은 168시간이 지난 뒤 채워졌다)
  const filledAtDeploy = [backfilledRow(D, 3), backfilledRow(D, 10), backfilledRow(D, 20)];
  return [...openedLate, ...notOpened, ...openedInWindow, ...filledAtDeploy];
}

it("TC-open-to-unlock-025 미열람 비율 계산이 AC 픽스처에서 분모 20·미열람 3·15%·판정함을 낸다", () => {
  // 배포 뒤 결제 확인 20행은 모두 측정 시각의 168시간 앞보다 이르다
  const openedInWindow = Array.from({ length: 17 }, (_, i) => openedAfter(plus(C, { minutes: i }), 1 + i));
  const rows: PurchaseTimes[] = [
    ...openedInWindow,
    neverOpened(C),
    neverOpened(C, { refundedAt: plus(C, { hours: 1 }) }),
    openedAfter(C, 200),
    // 결제 확인이 측정 시각 100시간 앞이라 아직 168시간이 지나지 않은 행이다
    neverOpened(plus(M, { hours: -100 })),
    // 배포 전에 결제하고 배포 때 열람 시각이 채워진 행이다
    backfilledRow(D, 3),
    backfilledRow(D, 10),
  ];
  expect(rows).toHaveLength(23);

  const first = computeUnopenedRate(rows, M, D);
  expect(first.denominator, "분모는 배포 뒤 결제 20행이다 (채움 2행이 들면 22 최근 1행이 들면 21)").toBe(20);
  expect(first.unopened, "미열람은 열지 않은 1행과 환불된 1행과 200시간 뒤에 연 1행이다 (채움 행이 들면 4)").toBe(3);
  expect(first.ratePercent).toBe(15);
  expect(first.verdict).toBe("judged");
  expect(first.deployedAt).toEqual(D);
  expect(first.measuredAt).toEqual(M);

  const firstLines = formatUnopenedRate(first);
  expect(firstLines[0] ?? "", "첫 줄에 배포 시각이 있어야 한다").toContain(DEPLOYED_TEXT);
  expect(firstLines[0] ?? "", "첫 줄에 측정 시각이 있어야 한다").toContain(MEASURED_TEXT);
  expect(readable(firstLines)).toContain("판정함");
  expectJsonLastLine(firstLines);

  const second = computeUnopenedRate(
    rows.filter((row) => row !== openedInWindow[0]),
    M,
    D,
  );
  expect(second.denominator).toBe(19);
  expect(second.unopened).toBe(3);
  expect(second.ratePercent).toBe(15.79);
  expect(second.verdict).toBe("not_judged");

  const secondLines = formatUnopenedRate(second);
  expect(readable(secondLines)).toContain("15.79");
  expect(readable(secondLines)).toContain("판정 안 함");
  expectJsonLastLine(secondLines);

  expect(MIN_DENOMINATOR).toBe(20);
  expect(UNOPENED_WINDOW_MS).toBe(604800000);
});

it("TC-open-to-unlock-026 미열람 비율의 168시간 경계는 정각을 안으로 센다", () => {
  // 이 168시간은 미열람 비율을 재는 지표 경계다. 날짜 단위로 세는 환불 기간과는 다른 경계라 시간 단위로 그대로 둔다.
  const edge = plus(M, { hours: -168 });
  const confirmedEarly = plus(M, { hours: -200 });
  const cases: { name: string; row: PurchaseTimes; expected: { denominator: number; unopened: number } }[] = [
    {
      name: "결제 확인이 측정 시각 168시간 앞 정각",
      row: neverOpened(edge),
      expected: { denominator: 1, unopened: 1 },
    },
    {
      name: "결제 확인이 측정 시각 168시간 앞보다 1밀리초 뒤",
      row: neverOpened(plus(edge, { ms: 1 })),
      expected: { denominator: 0, unopened: 0 },
    },
    {
      name: "결제 확인 뒤 정확히 168시간에 열람",
      row: openedAfter(confirmedEarly, 168),
      expected: { denominator: 1, unopened: 0 },
    },
    {
      name: "결제 확인 뒤 168시간 1밀리초에 열람",
      row: makePurchaseTimes({ paymentConfirmedAt: confirmedEarly, openedAt: plus(confirmedEarly, { hours: 168, ms: 1 }) }),
      expected: { denominator: 1, unopened: 1 },
    },
    {
      name: "결제 확인이 정확히 배포 시각",
      row: neverOpened(D),
      expected: { denominator: 0, unopened: 0 },
    },
    {
      name: "결제 확인이 배포 시각 1밀리초 뒤",
      row: neverOpened(plus(D, { ms: 1 })),
      expected: { denominator: 1, unopened: 1 },
    },
    {
      name: "결제 확인 시각이 null",
      row: makePurchaseTimes({ paymentConfirmedAt: null }),
      expected: { denominator: 0, unopened: 0 },
    },
  ];

  const observed = Object.fromEntries(
    cases.map(({ name, row }) => {
      const { denominator, unopened } = computeUnopenedRate([row], M, D);
      return [name, { denominator, unopened }];
    }),
  );
  const expected = Object.fromEntries(cases.map(({ name, expected: counts }) => [name, counts]));
  expect(observed, "경계마다 그 행 하나만 담은 집합의 분모와 미열람").toEqual(expected);

  const empty = computeUnopenedRate([], M, D);
  expect(empty.denominator).toBe(0);
  expect(empty.unopened).toBe(0);
  expect(empty.ratePercent, "분모가 0 이면 비율은 null 이다").toBeNull();
  expect(empty.verdict).toBe("not_judged");
});

it("TC-open-to-unlock-031 월 측정 시각(1일 00:00 KST)으로 미열람 비율 도구가 정의대로 돈다", async () => {
  const twentyPercentRows = monthRows(5);
  const twentyFourPercentRows = monthRows(6);
  expect(twentyPercentRows).toHaveLength(28);
  expect(twentyFourPercentRows).toHaveLength(28);

  const measuredAt = await readOffsetTime(MEASURED_TEXT);
  const deployedAt = await readOffsetTime(DEPLOYED_TEXT);
  expect(measuredAt.toISOString(), "KST 12월 1일 0시는 UTC 11월 30일 15시다").toBe("2026-11-30T15:00:00.000Z");
  expect(deployedAt.toISOString(), "KST 11월 1일 10시는 UTC 11월 1일 1시다").toBe("2026-11-01T01:00:00.000Z");

  const sets = [
    { rows: twentyPercentRows, unopened: 5, ratePercent: 20 },
    { rows: twentyFourPercentRows, unopened: 6, ratePercent: 24 },
  ];
  for (const { rows, unopened, ratePercent } of sets) {
    const label = `미열람 ${unopened}건 집합`;
    const result = computeUnopenedRate(rows, measuredAt, deployedAt);
    expect(result.denominator, `${label}의 분모는 배포 뒤 결제 25행이다 (배포 전 채움 3행은 빠진다)`).toBe(25);
    expect(result.unopened, `${label}의 미열람`).toBe(unopened);
    expect(result.ratePercent, `${label}의 비율`).toBe(ratePercent);
    expect(result.verdict, `${label}의 판정`).toBe("judged");

    const lines = formatUnopenedRate(result);
    expect(lines[0] ?? "", `${label} 출력 첫 줄에 배포 시각이 넣은 문자열 그대로 있어야 한다`).toContain(DEPLOYED_TEXT);
    expect(lines[0] ?? "", `${label} 출력 첫 줄에 측정 시각이 넣은 문자열 그대로 있어야 한다`).toContain(MEASURED_TEXT);
    expect(hasNumber(readable(lines), 25), `${label} 출력에 분모 25 가 있어야 한다`).toBe(true);
    expect(hasNumber(readable(lines), ratePercent), `${label} 출력에 비율 ${ratePercent} 가 있어야 한다`).toBe(true);
  }

  const withoutOffset = await settle(() => parseIsoWithOffset(NO_OFFSET_TEXT));
  expect(withoutOffset.ok, "오프셋 없는 값은 던져야 한다").toBe(false);
  const thrown = withoutOffset.ok ? null : withoutOffset.error;
  expect(thrown).toBeInstanceOf(IsoOffsetError);
  expect((thrown as IsoOffsetError).raw).toBe(NO_OFFSET_TEXT);
});
