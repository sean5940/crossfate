import { describe, expect, it, vi } from "vitest";

import { encodeCustomData } from "../../apps/web/lib/payment/verify";
import { runRefund } from "./refund-run.mjs";

const NOW = new Date("2026-10-09T05:00:00.000Z");
const AT = NOW.toISOString();
const ROW = {
  id: "r1", product_id: "luck-deep", target_id: "abc", amount: 1000, payment_id: "pay-1", refunded_at: null,
  settled: 1, paid_at: "2026-10-07T00:00:00.000Z", opened_at: null, refund_claimed_at: null, refund_inquiry_at: null,
};
const PAID = {
  kind: "found",
  payment: { id: "pay-1", status: "PAID", currency: "KRW", channel: { type: "TEST" }, amount: { total: 1000 }, customData: null },
};
const INQUIRY_AT = new Date("2026-10-09T04:00:00.000Z");
const ARGS = { paymentId: "pay-1", reason: "중복 결제", target: "local", wranglerEnv: null, execute: false, orphan: false, inquiryAt: INQUIRY_AT };

function expectNoWrites({ portone, d1 }) {
  expect(portone.cancelPayment).not.toHaveBeenCalled();
  for (const name of ["markRefunded", "claimRefund", "completeRefund", "releaseRefundClaim"]) expect(d1[name]).not.toHaveBeenCalled();
}

// 호출 순서를 calls 에 남기고, 결과가 Error 면 던지고 아니면 그 값을 돌려준다.
const settle = (calls, name, outcome) => async () => {
  calls.push(name);
  if (outcome instanceof Error) throw outcome;
  return outcome;
};

// reread 는 첫 조회 뒤의 조회 결과다. 선점이 열람함으로 실패한 뒤 다시 읽는 행을 만든다.
function setup({ row = ROW, reread = row, lookup = PAID, cancel = { kind: "ok", status: "SUCCEEDED" }, claim = "claimed", complete = { ...ROW, refunded_at: AT }, release, wishDown } = {}) {
  const calls = [];
  const portone = {
    getPayment: vi.fn(async () => lookup),
    cancelPayment: vi.fn(async () => {
      calls.push("cancel");
      return cancel;
    }),
  };
  const d1 = {
    findByPaymentId: vi.fn().mockResolvedValueOnce(row).mockResolvedValue(reread),
    markRefunded: vi.fn(),
    markRefundedSql: vi.fn((id, at) => `update purchases set refunded_at = '${at}' where payment_id = '${id}';`),
    completeRefundSql: vi.fn((id) => `update purchases set refunded_at = now, refund_inquiry_at = then where payment_id = '${id}';`),
    releaseRefundClaimSql: vi.fn((id) => `update purchases set refund_claimed_at = null where payment_id = '${id}';`),
    claimRefund: vi.fn(settle(calls, "claim", claim)),
    completeRefund: vi.fn(settle(calls, "complete", complete)),
    releaseRefundClaim: vi.fn(settle(calls, "release", release)),
    takeWishDown: vi.fn(settle(calls, "wishDown", wishDown)),
    takeWishDownSql: vi.fn((id) => `update bell_paid_wishes set body = null where payment_id = '${id}';`),
  };
  return { portone, d1, calls, deps: { portone, d1, now: NOW } };
}

describe("환불 실행 흐름", () => {
  it("--execute 없이 돌리면 선점·취소·기록을 부르지 않고 결제 아이디·금액·대상·바뀔 칸·문의 접수 시각을 보여 준다", async () => {
    const { deps, portone, d1 } = setup();
    const { exitCode, lines } = await runRefund(ARGS, deps);
    expect(exitCode).toBe(0);
    expectNoWrites({ portone, d1 });
    const text = lines.join("\n");
    expect(text).toContain("pay-1");
    expect(text).toContain("1000");
    expect(text).toContain("luck-deep / abc");
    expect(text).toContain("문의 접수 시각: 2026-10-09T13:00:00+09:00");
    for (const column of ["refund_claimed_at", "refunded_at", "refund_inquiry_at"]) expect(text).toContain(column);
  });

  // 호출 순서가 기록 한 번에서 선점 → 취소 → 마무리로 바뀌고 마무리에 문의 접수 시각이 간다 (ADR-0002 실행 1~3).
  it("--execute 로 돌리면 처리 중 표시를 잡고 그 결제 아이디를 취소한 뒤 환불 시각과 문의 접수 시각을 기록한다", async () => {
    const { deps, portone, d1, calls } = setup();
    const { exitCode, lines } = await runRefund({ ...ARGS, execute: true }, deps);
    expect(exitCode).toBe(0);
    expect(calls).toEqual(["claim", "cancel", "complete"]);
    expect(d1.claimRefund).toHaveBeenCalledWith("pay-1", NOW);
    expect(portone.cancelPayment).toHaveBeenCalledWith("pay-1", { reason: "중복 결제", currentCancellableAmount: 1000 });
    expect(d1.completeRefund).toHaveBeenCalledWith("pay-1", NOW, INQUIRY_AT);
    expect(lines).toContain("환불: 전액 1000원 취소 요청함");
    // JSON 줄의 ranAt 은 첫 줄 표가 보지 못한다. 첫 줄은 runRefund 가 따로 두기 때문이다.
    expect(JSON.parse(lines.at(-1))).toMatchObject({ outcome: "refunded", purchaseId: "r1", ranAt: "2026-10-09T14:00:00+09:00" });
  });

  it("달러 결제를 --execute 로 환불하면 포트원이 읽어 준 최소 단위 금액으로 취소하고 US$ 금액 줄과 JSON 통화를 남긴다", async () => {
    const lookup = { kind: "found", payment: { ...PAID.payment, currency: "USD", amount: { total: 199 } } };
    const { deps, portone } = setup({ row: { ...ROW, amount: 199 }, lookup });
    const { exitCode, lines } = await runRefund({ ...ARGS, execute: true }, deps);
    expect(exitCode).toBe(0);
    expect(portone.cancelPayment).toHaveBeenCalledWith("pay-1", { reason: "중복 결제", currentCancellableAmount: 199 });
    expect(lines).toContain("환불: 전액 US$1.99 취소 요청함");
    expect(JSON.parse(lines.at(-1))).toMatchObject({ outcome: "refunded", amount: 199, currency: "USD" });
  });

  // 아래 두 시험은 종료 코드를 2 에서 1 로 바꿨다. 없는 결제와 이미 환불은 거절이 아니라 입력 오류다 (ADR-0002 2절 판정 1·종료 코드, TASK-0a 대응표).
  it("D1 에도 포트원에도 없는 결제 아이디는 아무것도 부르지 않고 0 이 아닌 코드로 끝난다", async () => {
    const { deps, portone, d1 } = setup({ row: null, lookup: { kind: "not_found" } });
    const { exitCode, lines } = await runRefund({ ...ARGS, execute: true }, deps);
    expect(exitCode).toBe(1);
    expect(lines.join("\n")).toContain("nothing_found");
    expect(portone.cancelPayment).not.toHaveBeenCalled();
    expect(d1.markRefunded).not.toHaveBeenCalled();
  });

  it("이미 환불 시각이 있는 결제는 아무것도 부르지 않고 0 이 아닌 코드로 끝난다", async () => {
    const { deps, portone, d1 } = setup({ row: { ...ROW, refunded_at: "2026-10-08T00:00:00.000Z" } });
    const { exitCode, lines } = await runRefund({ ...ARGS, execute: true }, deps);
    expect(exitCode).toBe(1);
    expect(lines.join("\n")).toContain("already_refunded");
    expect(portone.cancelPayment).not.toHaveBeenCalled();
    expect(d1.markRefunded).not.toHaveBeenCalled();
  });

  it("포트원에서 이미 취소된 결제는 D1 을 바꾸지 않고 직접 실행할 SQL 을 보여 준다", async () => {
    const lookup = { kind: "found", payment: { ...PAID.payment, status: "CANCELLED" } };
    const { deps, portone, d1 } = setup({ lookup });
    const { exitCode, lines } = await runRefund({ ...ARGS, execute: true }, deps);
    expect(exitCode).toBe(2);
    expect(lines.join("\n")).toContain("already_cancelled");
    expect(lines.join("\n")).toContain("update purchases set refunded_at");
    expect(portone.cancelPayment).not.toHaveBeenCalled();
    expect(d1.markRefunded).not.toHaveBeenCalled();
  });

  it.each([
    ["bell-wish", true],
    ["match-deep", false],
  ])("기한이 지난 %s 구매를 거절할 때 걸린 날을 보라는 줄이 있는지: %s", async (product_id, told) => {
    const { deps } = setup({ row: { ...ROW, product_id, paid_at: "2026-10-01T00:00:00.000Z" } });
    const { exitCode, lines } = await runRefund({ ...ARGS, inquiryAt: new Date("2026-10-08T15:00:00.000Z") }, deps);
    expect(exitCode).toBe(2);
    expect(lines.join("\n").includes("걸린 날부터 센다")).toBe(told);
    expect(JSON.parse(lines.at(-1)).reason).toBe("window_expired");
  });

  it("D1 에 없는 PAID 결제는 --orphan 없이 --execute 를 줘도 취소하지 않는다", async () => {
    const { deps, portone } = setup({ row: null });
    const { exitCode } = await runRefund({ ...ARGS, execute: true }, deps);
    expect(exitCode).toBe(2);
    expect(portone.cancelPayment).not.toHaveBeenCalled();
  });

  // 거절은 종료 코드 2, 입력 오류는 1 이고 둘 다 쓰기가 없다 (ADR-0002 2절). 양성 대조는 위 --execute 시험과 마지막 행(문의가 지금과 같은 시각)이다.
  // 행 칸을 undefined 로 주면 그 키를 지운다. 0005 가 더한 칸이 아직 없는 행을 만든다.
  const BEFORE_0005 = { opened_at: undefined, refund_claimed_at: undefined, refund_inquiry_at: undefined };
  it.each([
    ["열람 시각이 있는 구매는 --execute 여도 열람함으로 거절한다", { opened_at: "2026-10-08T09:00:00.000Z" }, {}, 2, "거절: 열람함"],
    ["열람 시각이 있는 구매는 dry-run 에서도 열람함으로 거절한다", { opened_at: "2026-10-08T09:00:00.000Z" }, { execute: false }, 2, "거절: 열람함"],
    // 결제 확인 2026-10-01T00:00Z 는 한국 시각 10월 1일 09:00 이라 기간 끝은 10월 9일 00:00 KST, 곧 2026-10-08T15:00Z 이다.
    [
      "문의가 환불 기간 끝 정각이면 기간 지남으로 거절한다",
      { paid_at: "2026-10-01T00:00:00.000Z" },
      { inquiryAt: new Date("2026-10-08T15:00:00.000Z") },
      2,
      "거절: 기간 지남",
    ],
    [
      "문의가 환불 기간 끝보다 1밀리초 이르면 dry-run 계획을 낸다",
      { paid_at: "2026-10-01T00:00:00.000Z" },
      { execute: false, inquiryAt: new Date("2026-10-08T14:59:59.999Z") },
      0,
      "dry-run: 아무것도 바꾸지 않았다",
    ],
    ["결제 확인 전 구매는 입력 오류로 끝난다", { settled: 0 }, {}, 1, "not_confirmed"],
    ["문의가 결제 확인보다 이르면 입력 오류로 끝난다", {}, { inquiryAt: new Date("2026-10-06T23:59:59.000Z") }, 1, "inquiry_before_confirmation"],
    ["문의가 지금보다 1밀리초 늦으면 입력 오류로 끝난다", {}, { inquiryAt: new Date("2026-10-09T05:00:00.001Z") }, 1, "inquiry_in_future"],
    ["처리 중 표시가 이미 있으면 입력 오류로 끝난다", { refund_claimed_at: "2026-10-09T03:00:00.000Z" }, {}, 1, "claim_in_progress"],
    ["마이그레이션 0005 를 적용하지 않은 행은 입력 오류로 끝난다", BEFORE_0005, {}, 1, "마이그레이션 0005"],
    ["문의가 지금과 같은 시각이면 dry-run 계획을 낸다", {}, { execute: false, inquiryAt: NOW }, 0, "dry-run: 아무것도 바꾸지 않았다"],
  ])("%s", async (_title, rowPatch, argsPatch, expected, needle) => {
    const row = { ...ROW, ...rowPatch };
    for (const [column, value] of Object.entries(row)) if (value === undefined) delete row[column];
    const { deps, portone, d1 } = setup({ row });
    const { exitCode, lines } = await runRefund({ ...ARGS, execute: true, ...argsPatch }, deps);
    expect(exitCode).toBe(expected);
    expect(lines.join("\n")).toContain(needle);
    expectNoWrites({ portone, d1 });
  });

  // 결제 준비가 실제로 싣는 customData 모양을 그대로 쓴다. 키를 손으로 적으면 스크립트와 같이 틀린다.
  it("--orphan dry-run 은 D1 행이 없어도 포트원 customData 로 상품과 대상을 보여 준다", async () => {
    const lookup = { kind: "found", payment: { ...PAID.payment, customData: encodeCustomData("luck-deep", "abc") } };
    const { deps, portone, d1 } = setup({ row: null, lookup });
    const { exitCode, lines } = await runRefund({ ...ARGS, orphan: true }, deps);
    expect(exitCode).toBe(0);
    expectNoWrites({ portone, d1 });
    expect(lines).toContain("대상: luck-deep / abc (포트원 customData 기준)");
  });

  it("--orphan --execute 면 포트원만 취소하고 D1 은 기록하지 않는다", async () => {
    const { deps, portone, d1, calls } = setup({ row: null });
    const { exitCode } = await runRefund({ ...ARGS, execute: true, orphan: true }, deps);
    expect(exitCode).toBe(0);
    expect(portone.cancelPayment).toHaveBeenCalledTimes(1);
    expect(d1.markRefunded).not.toHaveBeenCalled();
    expect(calls).toEqual(["cancel"]);
  });

  // 실패 경로의 종료 코드는 3·4 에서 모두 1 로 바꿨다. 환불 스크립트는 0·1·2 만 낸다 (ADR-0002 2절 종료 코드, TASK-0a 대응표 "기존 3·4 는 없앰").
  // 취소 실패는 표시를 풀고 기록 실패는 표시를 남긴다 (ADR-0002 실행 3, 3절 리스크 표 첫 행). 접수만 된 상태는 ADR 에 줄이 없어 기록하지 않고 표시를 남긴다.
  // calls 는 선점·취소·마무리·해제가 불린 순서다. ["claim"] 만 있는 행은 취소를 요청하지 않았다는 뜻이다.
  const BOOM = new Error("wrangler 실패");
  const CANCEL_ERROR = { kind: "error", message: "HTTP 500" };
  it.each([
    ["선점 직전에 열람이 끼면 열람함으로 거절하고 취소를 요청하지 않는다", { claim: "opened", reread: { ...ROW, opened_at: "2026-10-09T04:30:00.000Z" } }, 2, ["거절: 열람함"], ["claim"]],
    ["선점이 열람함으로 실패했는데 다시 읽을 행이 없으면 취소를 요청하지 않고 열람 시각을 읽지 못했다고 알린다", { claim: "opened", reread: null }, 1, ["열람 시각을 읽지 못했다", "취소 요청은 나가지 않았다"], ["claim"]],
    ["선점이 던지면 취소를 요청하지 않고 취소 요청은 나가지 않았다고 알린다", { claim: BOOM }, 1, ["취소 요청은 나가지 않았다"], ["claim"]],
    ["선점할 때 이미 환불돼 있으면 입력 오류로 끝나고 취소를 요청하지 않는다", { claim: "already_refunded" }, 1, ["already_refunded"], ["claim"]],
    ["선점할 때 다른 환불이 표시를 잡고 있으면 입력 오류로 끝나고 취소를 요청하지 않는다", { claim: "claim_in_progress" }, 1, ["claim_in_progress"], ["claim"]],
    ["취소 요청이 오류로 끝나면 처리 중 표시를 풀고 입력 오류 코드로 끝난다", { cancel: CANCEL_ERROR }, 1, ["취소됐을 수도 있으니"], ["claim", "cancel", "release"]],
    ["취소 요청이 오류로 끝나고 표시도 풀지 못하면 직접 실행할 해제 SQL 을 보여 준다", { cancel: CANCEL_ERROR, release: BOOM }, 1, ["set refund_claimed_at = null"], ["claim", "cancel", "release"]],
    ["포트원이 취소를 접수만 했으면 표시를 남기고 기록 SQL 을 안내한다", { cancel: { kind: "ok", status: "REQUESTED" } }, 1, ["update purchases set refunded_at"], ["claim", "cancel"]],
    ["취소 뒤 기록이 던지면 구매 id 와 기록 실패를 알리고 직접 실행할 SQL 을 보여 준다", { complete: BOOM }, 1, ["구매 r1: 취소 요청 성공, 기록 실패", "update purchases set refunded_at"], ["claim", "cancel", "complete"]],
  ])("%s", async (_title, setupPatch, expectedExit, needles, expectedCalls) => {
    const { deps, d1, calls } = setup(setupPatch);
    const { exitCode, lines } = await runRefund({ ...ARGS, execute: true }, deps);
    expect(exitCode).toBe(expectedExit);
    for (const needle of needles) expect(lines.join("\n")).toContain(needle);
    expect(calls).toEqual(expectedCalls);
    for (const name of ["claimRefund", "completeRefund", "releaseRefundClaim"]) for (const call of d1[name].mock.calls) expect(call[0]).toBe("pay-1");
  });

  it("--orphan --execute 에서 취소 요청이 오류로 끝나면 D1 은 건드리지 않고 입력 오류 코드로 끝난다", async () => {
    const { deps, calls } = setup({ row: null, cancel: CANCEL_ERROR });
    const { exitCode } = await runRefund({ ...ARGS, execute: true, orphan: true }, deps);
    expect(exitCode).toBe(1);
    expect(calls).toEqual(["cancel"]);
  });
});

// 연결 결제는 어떤 결과로 끝나든 출력의 맨 앞 줄이 실행 시각이다. 운영자가 그 줄을 배포 체크리스트에 옮겨 적는다 (ADR-0002 2절 출력, 구현 문서 판정 요약 1).
// 환불이 끝나면 계획 줄 뒤에 결과 줄이 붙는다. 그 결과 줄이 같은 실행 시각 줄을 한 번 더 내지 않는지도 이 표가 본다.
// --orphan 출력은 이전과 같아야 하므로 실행 시각 줄이 없다.
describe("환불 실행 흐름의 출력 첫 줄", () => {
  const RAN_AT_LINE = "실행 시각: 2026-10-09T14:00:00+09:00";
  const isRanAtLine = (line) => line.startsWith("실행 시각");
  const BOOM = new Error("wrangler 실패");
  const withoutOpenStepColumns = () => {
    const row = { ...ROW };
    for (const column of ["opened_at", "refund_claimed_at", "refund_inquiry_at"]) delete row[column];
    return row;
  };

  it.each([
    [
      "D1 조회가 실패하면",
      {},
      {},
      ({ d1 }) => {
        d1.findByPaymentId = vi.fn().mockRejectedValue(BOOM);
      },
    ],
    ["포트원 조회가 실패하면", { lookup: { kind: "error", message: "HTTP 500" } }],
    ["포트원에서 이미 취소된 결제라 거절하면", { lookup: { kind: "found", payment: { ...PAID.payment, status: "CANCELLED" } } }],
    ["마이그레이션 0005 를 적용하지 않은 행이라 오류로 끝나면", { row: withoutOpenStepColumns() }],
    ["열람 시각이 있어 거절하면", { row: { ...ROW, opened_at: "2026-10-08T09:00:00.000Z" } }],
    ["결제 확인 전 구매라 오류로 끝나면", { row: { ...ROW, settled: 0 } }],
    ["--execute 없이 계획만 내면", {}, { execute: false }],
    ["처리 중 표시를 잡다가 던지면", { claim: BOOM }],
    ["취소 요청이 오류로 끝나면", { cancel: { kind: "error", message: "HTTP 500" } }],
    ["포트원이 취소를 접수만 했으면", { cancel: { kind: "ok", status: "REQUESTED" } }],
    ["취소 뒤 기록이 던지면", { complete: BOOM }],
    ["환불이 끝나면", {}],
  ])("%s 실행 시각 줄이 맨 앞에 한 번만 나온다", async (_title, setupPatch, argsPatch = {}, prepare = () => {}) => {
    const mocks = setup(setupPatch);
    prepare(mocks);
    const { lines } = await runRefund({ ...ARGS, execute: true, ...argsPatch }, mocks.deps);
    expect(lines[0]).toBe(RAN_AT_LINE);
    expect(lines.filter(isRanAtLine)).toEqual([RAN_AT_LINE]);
  });

  it.each([
    ["--orphan 으로 계획만 내면", { execute: false }],
    ["--orphan --execute 로 포트원만 취소하면", { execute: true }],
  ])("%s 실행 시각 줄이 나오지 않는다", async (_title, argsPatch) => {
    const { deps } = setup({ row: null });
    const { lines } = await runRefund({ ...ARGS, orphan: true, ...argsPatch }, deps);
    expect(lines.filter(isRanAtLine)).toEqual([]);
  });
});

describe("1,000원 소원지 환불", () => {
  const WISH_ROW = { ...ROW, product_id: "bell-wish", target_id: "wishid000001" };
  const WISH_SQL = "update bell_paid_wishes set body = null where payment_id = 'pay-1';";
  const EXECUTE = { ...ARGS, execute: true };

  it("환불을 기록한 뒤 소원지를 내리고 글을 지운다", async () => {
    const { deps, d1, calls } = setup({ row: WISH_ROW });
    const { exitCode, lines } = await runRefund(EXECUTE, deps);
    expect(exitCode).toBe(0);
    expect(calls).toEqual(["claim", "cancel", "complete", "wishDown"]);
    expect(d1.takeWishDown).toHaveBeenCalledWith("pay-1");
    expect(lines.join("\n")).toContain("소원지를 내렸다");
  });

  it("dry-run 과 취소 실패에는 글을 지우지 않는다", async () => {
    for (const [args, over] of [[ARGS, {}], [EXECUTE, { cancel: { kind: "error", message: "HTTP 500" } }]]) {
      const { deps, d1 } = setup({ row: WISH_ROW, ...over });
      await runRefund(args, deps);
      expect(d1.takeWishDown).not.toHaveBeenCalled();
    }
  });

  it("글을 지우지 못하면 실패로 끝나고 직접 돌릴 SQL 을 찍는다", async () => {
    const { deps } = setup({ row: WISH_ROW, wishDown: new Error("wrangler 실패") });
    const { exitCode, lines } = await runRefund(EXECUTE, deps);
    expect(exitCode).toBe(1);
    expect(lines).toContain(WISH_SQL);
    expect(JSON.parse(lines.at(-1))).toMatchObject({ outcome: "refunded" });
  });

  it("취소가 접수만 됐거나 기록에 실패하면 글을 지울 SQL 도 함께 찍는다", async () => {
    for (const over of [{ cancel: { kind: "ok", status: "REQUESTED" } }, { complete: null }]) {
      const { deps } = setup({ row: WISH_ROW, ...over });
      expect((await runRefund(EXECUTE, deps)).lines).toContain(WISH_SQL);
    }
  });

  it("리포트 환불에는 소원지 문장을 돌리지 않는다", async () => {
    const { deps, d1 } = setup();
    await runRefund(EXECUTE, deps);
    expect(d1.takeWishDown).not.toHaveBeenCalled();
  });
});
