/**
 * 환불 판정의 .mjs 사본: 시각 읽기·쓰기, 판정, D1 행 변환, 선점 실패 사유.
 * 네트워크와 파일을 만지지 않고 가져오는 모듈도 없어 node 가 바로 읽는다.
 *
 * TS 정본은 아래와 같다. .mjs 는 TS 를 import 할 수 없어 따로 썼으니 한쪽을 고치면 다른 쪽도 본다.
 *   - apps/web/server/refund/decide-refund.ts: 판정
 *   - apps/web/server/time.ts: 시각 읽기·쓰기
 *   - apps/web/server/purchases/d1-purchase-store.ts 의 toRecord: D1 행 변환
 *   - apps/web/server/purchases/purchase-rules.ts 의 explainClaimMiss: 선점 실패 사유
 * refund-decision.test.mjs 가 같은 입력에 두 구현이 같은 결과를 내는지 견준다.
 */

/** 환불 입력이 판정할 수 없는 꼴일 때 던진다. 원인은 `code` 에 담는다. */
export class RefundInputError extends Error {
  constructor(code, message = code) {
    super(message);
    this.name = "RefundInputError";
    this.code = code;
  }
}

/** 오프셋이 없거나 꼴이 틀린 시각 문자열을 만났을 때 던진다. 받은 원문을 `raw` 에 담는다. */
export class IsoOffsetError extends Error {
  constructor(raw) {
    super(`오프셋이 든 ISO 8601 시각이 아니다: ${raw}`);
    this.name = "IsoOffsetError";
    this.raw = raw;
  }
}

const ISO_WITH_OFFSET =
  /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2})(?:\.(\d{3}))?)?(?:Z|([+-])(\d{2}):(\d{2}))$/;

const KST_OFFSET_MS = 9 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * 'YYYY-MM-DDTHH:mm[:ss[.sss]](Z|±HH:MM)' 만 받는다.
 * 날짜 문자열을 `new Date(raw)` 로 읽지 않는다. 2월 30일을 3월 2일로 굴려 읽는 엔진이 있어서 범위를 직접 검사한다.
 */
export function parseIsoWithOffset(raw) {
  const match = ISO_WITH_OFFSET.exec(raw);
  if (!match) throw new IsoOffsetError(raw);

  const [, year, month, day, hour, minute, second, millis, sign, offsetHour, offsetMinute] = match;
  const hours = Number(hour);
  const minutes = Number(minute);
  const seconds = Number(second ?? 0);
  const offsetHours = Number(offsetHour ?? 0);
  const offsetMinutes = Number(offsetMinute ?? 0);
  if (hours > 23 || minutes > 59 || seconds > 59 || offsetHours > 23 || offsetMinutes > 59) {
    throw new IsoOffsetError(raw);
  }

  // 연 0~99 는 `Date.UTC` 가 1900년대로 읽으므로 `setUTCFullYear` 로 넣는다.
  const wallClock = new Date(0);
  wallClock.setUTCFullYear(Number(year), Number(month) - 1, Number(day));
  wallClock.setUTCHours(hours, minutes, seconds, Number(millis ?? 0));
  // 없는 달이나 그 달에 없는 날이면 날짜가 다음 달로 굴러가 입력과 달라진다.
  if (wallClock.getUTCMonth() !== Number(month) - 1 || wallClock.getUTCDate() !== Number(day)) {
    throw new IsoOffsetError(raw);
  }

  const offsetMs = (sign === "-" ? -1 : 1) * (offsetHours * 60 + offsetMinutes) * 60 * 1000;
  return new Date(wallClock.getTime() - offsetMs);
}

/** 'YYYY-MM-DDTHH:mm:ss+09:00' 꼴로 쓴다. 밀리초는 버린다. */
export function formatKst(date) {
  return `${new Date(date.getTime() + KST_OFFSET_MS).toISOString().slice(0, 19)}+09:00`;
}

/**
 * 환불 기간이 끝나는 시각이다. 결제 확인 시각의 한국 날짜에 8일을 더한 날 00:00:00 KST 다.
 * 이 시각 정각부터는 기간 밖이다. 한국 시간은 서머타임이 없어 오프셋을 고정 상수로 두고 지역 시간 메서드는 쓰지 않는다.
 */
export function refundWindowEndsAt(paymentConfirmedAt) {
  const kstDayStartMs = Math.floor((paymentConfirmedAt.getTime() + KST_OFFSET_MS) / DAY_MS) * DAY_MS - KST_OFFSET_MS;
  return new Date(kstDayStartMs + 8 * DAY_MS);
}

/** 환불 기간의 마지막 시각이다. 끝 시각보다 1초 앞이다. */
export function refundWindowLastSecond(paymentConfirmedAt) {
  return new Date(refundWindowEndsAt(paymentConfirmedAt).getTime() - 1000);
}

/**
 * 쓰기 없이 판정만 한다. 입력 오류를 거절보다 먼저 보고, 그다음 열람, 그다음 환불 기간 순서다.
 * 열람 시각이 있으면 문의 시각과 견주지 않고 `opened` 로 거절한다. 처리 중 표시는 보지 않고 선점 단계에서 걸러낸다.
 * 문의 시각이 시계보다 뒤인지는 이 함수가 시계를 받지 않으므로 호출하는 쪽이 본다.
 * @returns {{ kind: "refund", amount: number, inquiryAt: Date }
 *   | { kind: "reject", reason: "opened", openedAt: Date }
 *   | { kind: "reject", reason: "window_expired", paymentConfirmedAt: Date, windowEndsAt: Date, windowLastSecond: Date, inquiryAt: Date }}
 */
export function decideRefund(purchase, inquiryAt) {
  const { paymentConfirmedAt } = purchase;
  if (paymentConfirmedAt === null) {
    throw new RefundInputError("not_confirmed", `구매 ${purchase.id}: 결제가 아직 확인되지 않았다`);
  }
  if (purchase.refundedAt !== null) {
    throw new RefundInputError(
      "already_refunded",
      `구매 ${purchase.id}: 이미 환불됐다 (환불 시각 ${formatKst(purchase.refundedAt)})`,
    );
  }
  if (inquiryAt.getTime() < paymentConfirmedAt.getTime()) {
    throw new RefundInputError(
      "inquiry_before_confirmation",
      `구매 ${purchase.id}: 문의 접수 시각 ${formatKst(inquiryAt)} 이 결제 확인 시각 ${formatKst(paymentConfirmedAt)} 보다 이르다`,
    );
  }
  if (purchase.openedAt !== null) {
    return { kind: "reject", reason: "opened", openedAt: purchase.openedAt };
  }
  const windowEndsAt = refundWindowEndsAt(paymentConfirmedAt);
  if (inquiryAt.getTime() >= windowEndsAt.getTime()) {
    const windowLastSecond = refundWindowLastSecond(paymentConfirmedAt);
    return { kind: "reject", reason: "window_expired", paymentConfirmedAt, windowEndsAt, windowLastSecond, inquiryAt };
  }
  return { kind: "refund", amount: purchase.amount, inquiryAt };
}

/** 저장된 시각 문자열을 읽는다. 칸이 비었거나 키가 없으면 null 이다. `Z` 꼴과 `+09:00` 꼴은 같은 순간으로 읽힌다. */
function readStoredTime(value) {
  if (!value) return null;
  return new Date(value);
}

/**
 * wrangler 가 낸 D1 행(snake_case)을 `decideRefund` 가 받는 구매 기록 꼴로 바꾼다.
 * 결제 확인 시각은 `settled` 가 1 일 때만 `paid_at` 으로 읽는다. 0005 이관 전 행처럼 키가 없는 칸은 null 이다.
 * TS 쪽은 상품 칸이 두 상품 밖이면 null 을 돌리지만 이 사본은 보지 않는다. 스크립트는 결제 아이디로 행을 찾고 판정은 상품을 쓰지 않는다.
 */
export function recordFromRow(row) {
  return {
    id: row.id,
    product: row.product_id,
    subjectId: row.target_id,
    amount: row.amount ?? 0,
    paymentKey: row.payment_id ?? "",
    paymentConfirmedAt: row.settled === 1 ? readStoredTime(row.paid_at) : null,
    openedAt: readStoredTime(row.opened_at),
    refundedAt: readStoredTime(row.refunded_at),
    refundInquiryAt: readStoredTime(row.refund_inquiry_at),
    refundClaimedAt: readStoredTime(row.refund_claimed_at),
    currency: row.currency,
    payChannel: row.pay_channel,
    settleFailure: row.settle_failure,
    settleCheckedAt: readStoredTime(row.settle_checked_at),
  };
}

const OPEN_STEP_COLUMNS = ["opened_at", "refund_claimed_at", "refund_inquiry_at"];

/** 읽은 행에 0005 이관이 더한 칸 셋이 모두 있는지 본다. 값이 null 이어도 키가 있으면 있는 것이다. */
export function hasOpenStepColumns(row) {
  return OPEN_STEP_COLUMNS.every((column) => Object.hasOwn(row, column));
}

/**
 * 선점하지 못했을 때 까닭을 판정한다. 선점할 수 있는 상태면 null 이다.
 * 구매가 없거나 결제 확인 전인 경우에 맞는 값이 없어 취소 요청이 나가지 않는 쪽인 `already_refunded` 로 답한다.
 * @returns {"already_refunded" | "opened" | "claim_in_progress" | null}
 */
export function explainClaimMiss(record) {
  if (record === null || record.paymentConfirmedAt === null) {
    return "already_refunded";
  }
  if (record.refundedAt !== null) {
    return "already_refunded";
  }
  if (record.openedAt !== null) {
    return "opened";
  }
  if (record.refundClaimedAt !== null) {
    return "claim_in_progress";
  }
  return null;
}
