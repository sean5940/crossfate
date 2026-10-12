/**
 * 환불 판정의 .mjs 사본: 시각 읽기·쓰기, 판정.
 * 네트워크와 파일을 만지지 않고 가져오는 모듈도 없어 node 가 바로 읽는다.
 *
 * TS 정본은 아래와 같다. .mjs 는 TS 를 import 할 수 없어 따로 썼으니 한쪽을 고치면 다른 쪽도 본다.
 *   - apps/web/server/refund/decide-refund.ts: 판정
 *   - apps/web/server/time.ts: 시각 읽기·쓰기
 * refund-decision.test.mjs 가 같은 입력에 두 구현이 같은 결과를 내는지 견준다.
 */

export const REFUND_WINDOW_MS = 168 * 60 * 60 * 1000;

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
 * 쓰기 없이 판정만 한다. 입력 오류를 거절보다 먼저 보고, 그다음 열람, 그다음 168시간 기간 순서다.
 * 열람 시각이 있으면 문의 시각과 견주지 않고 `opened` 로 거절한다. 처리 중 표시는 보지 않고 선점 단계에서 걸러낸다.
 * 문의 시각이 시계보다 뒤인지는 이 함수가 시계를 받지 않으므로 호출하는 쪽이 본다.
 * @returns {{ kind: "refund", amount: number, inquiryAt: Date }
 *   | { kind: "reject", reason: "opened", openedAt: Date }
 *   | { kind: "reject", reason: "window_expired", paymentConfirmedAt: Date, windowEndsAt: Date, inquiryAt: Date }}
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
  const windowEndsAt = new Date(paymentConfirmedAt.getTime() + REFUND_WINDOW_MS);
  if (inquiryAt.getTime() > windowEndsAt.getTime()) {
    return { kind: "reject", reason: "window_expired", paymentConfirmedAt, windowEndsAt, inquiryAt };
  }
  return { kind: "refund", amount: purchase.amount, inquiryAt };
}
