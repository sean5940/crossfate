/**
 * 환불 스크립트의 순수 판정: 인자 해석, 종료 코드, 거절 사유.
 * 네트워크와 파일을 만지지 않는다.
 */

import { parseArgs } from "node:util";

import { IsoOffsetError, parseIsoWithOffset } from "./refund-decision.mjs";

// apps/web/lib/payment/confirm.ts 의 PAYMENT_ID_PATTERN 과 같은 식이다. 한쪽만 고치지 않는다.
export const PAYMENT_ID_PATTERN = /^[A-Za-z0-9_-]{1,64}$/;
const ENV_NAME_PATTERN = /^[a-z][a-z0-9_-]{0,31}$/;

export const EXIT = { OK: 0, USAGE: 1, REFUSED: 2, EXTERNAL: 3, PARTIAL: 4 };

const OPTIONS = {
  reason: { type: "string" },
  local: { type: "boolean" },
  remote: { type: "boolean" },
  env: { type: "string" },
  execute: { type: "boolean" },
  orphan: { type: "boolean" },
  "inquiry-at": { type: "string" },
  help: { type: "boolean" },
};

const INQUIRY_AT_EXAMPLE = "2026-10-10T14:03:00+09:00";

/**
 * 문의 접수 시각 인자를 읽는다. 구매 행이 없는 --orphan 에는 견줄 결제 확인 시각이 없어 이 인자를 받지 않는다.
 * @returns {{ ok: true, inquiryAt: Date | null } | { ok: false, message: string }}
 */
function readInquiryAt(raw, orphan) {
  if (orphan) {
    if (raw !== undefined) {
      return { ok: false, message: "--orphan 에는 --inquiry-at 을 함께 줄 수 없다. 구매 행이 없어 쓰이지 않는 값이다." };
    }
    return { ok: true, inquiryAt: null };
  }
  if (raw === undefined) {
    return {
      ok: false,
      message: `--inquiry-at 이 필요하다. 문의를 접수한 시각을 오프셋과 함께 적는다 (예: --inquiry-at ${INQUIRY_AT_EXAMPLE}).`,
    };
  }
  try {
    return { ok: true, inquiryAt: parseIsoWithOffset(raw) };
  } catch (error) {
    if (!(error instanceof IsoOffsetError)) throw error;
    return {
      ok: false,
      message: `--inquiry-at 값 "${raw}" 을 읽을 수 없다. 오프셋이 든 실제 시각이어야 한다 (예: ${INQUIRY_AT_EXAMPLE}).`,
    };
  }
}

/** @returns {{ ok: true, help: true } | { ok: true, args: object } | { ok: false, message: string }} */
export function parseRefundArgs(argv, env) {
  let parsed;
  try {
    parsed = parseArgs({ args: argv, options: OPTIONS, allowPositionals: true, strict: true });
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : String(error) };
  }
  const { values, positionals } = parsed;
  if (values.help) return { ok: true, help: true };

  if (positionals.length !== 1) return { ok: false, message: "결제 아이디를 하나만 적어야 한다." };
  const paymentId = positionals[0];
  if (!PAYMENT_ID_PATTERN.test(paymentId)) {
    return { ok: false, message: "결제 아이디는 영문자·숫자·밑줄·하이픈 1~64자여야 한다." };
  }

  const reason = (values.reason ?? "").trim();
  if (reason.length < 1 || reason.length > 200) {
    return { ok: false, message: "--reason 은 공백을 뺀 1자 이상 200자 이하로 적어야 한다." };
  }

  if (Boolean(values.local) === Boolean(values.remote)) {
    return { ok: false, message: "--local 과 --remote 중 정확히 하나를 줘야 한다." };
  }

  if (values.env !== undefined && !ENV_NAME_PATTERN.test(values.env)) {
    return { ok: false, message: "--env 이름 형식이 맞지 않는다." };
  }

  if (!env.PORTONE_API_SECRET) {
    return { ok: false, message: "환경 변수 PORTONE_API_SECRET 이 비어 있다." };
  }

  const orphan = Boolean(values.orphan);
  const inquiry = readInquiryAt(values["inquiry-at"], orphan);
  if (!inquiry.ok) return inquiry;

  return {
    ok: true,
    args: {
      paymentId,
      reason,
      target: values.local ? "local" : "remote",
      wranglerEnv: values.env ?? null,
      execute: Boolean(values.execute),
      orphan,
      inquiryAt: inquiry.inquiryAt,
    },
  };
}

function refuse(code, message) {
  return { ok: false, code, message };
}

/**
 * 판정 순서는 앞이 우선이다. 환불 시각이 이미 있으면 포트원 상태를 보기 전에 멈춘다.
 * @param {{ row: object | null, lookup: { kind: "found", payment: object } | { kind: "not_found" }, orphan: boolean }} input
 */
export function judgeRefund({ row, lookup, orphan }) {
  if (!row && lookup.kind === "not_found") {
    return refuse("nothing_found", "D1 에도 포트원에도 이 결제 아이디가 없다.");
  }
  if (row?.refunded_at) {
    return refuse("already_refunded", `D1 에 이미 환불 시각이 있다 (${row.refunded_at}).`);
  }
  if (row && lookup.kind === "not_found") {
    return refuse("d1_without_payment", "D1 에는 있는데 포트원에는 없는 결제다. 취소할 수 없다.");
  }
  const payment = lookup.payment;
  if (payment.status === "CANCELLED" || payment.status === "PARTIAL_CANCELLED") {
    return refuse("already_cancelled", `포트원에서 이미 취소된 결제다 (${payment.status}).`);
  }
  if (payment.status !== "PAID") {
    return refuse("not_paid", `결제 완료 상태가 아니다 (${payment.status ?? "상태 없음"}).`);
  }
  const total = payment.amount?.total;
  if (typeof total !== "number" || !Number.isInteger(total) || total <= 0) {
    return refuse("bad_amount", "포트원 응답에서 결제 금액을 읽을 수 없다.");
  }
  if (!row && !orphan) {
    return refuse(
      "orphan_needs_flag",
      "포트원에만 있는 결제다. 이중 결제로 포트원만 취소하려면 --orphan 을 붙인다.",
    );
  }
  if (row && orphan) {
    return refuse(
      "orphan_has_row",
      "D1 에 이 결제 아이디의 구매 행이 있다. --orphan 은 D1 을 닫지 않아 리포트가 열린 채 남는다.",
    );
  }
  return { ok: true, mode: orphan ? "orphan" : "linked" };
}
