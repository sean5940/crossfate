/**
 * 결제 대조의 보고: 운영자가 읽을 출력 줄과 취소 명령 예시를 만든다. 취소는 부르지 않고 사람이 refund.mjs --orphan 으로 한다.
 */

import { PAYMENT_ID_PATTERN } from "./refund-rules.mjs";

/**
 * 포트원 응답의 결제 아이디를 셸 명령에 그대로 붙여 복사 실행하지 않도록 형식이 맞는 아이디만 명령으로 만든다.
 * @param {string} paymentId
 * @param {{ target: "local" | "remote", wranglerEnv: string | null }} d1Target
 * @returns {string | null}
 */
export function orphanCommand(paymentId, d1Target) {
  if (!PAYMENT_ID_PATTERN.test(paymentId)) return null;
  const env = d1Target.wranglerEnv ? ` --env ${d1Target.wranglerEnv}` : "";
  const where = d1Target.target === "local" ? "--local" : "--remote";
  return `node scripts/ops/refund.mjs ${paymentId} --reason "<사유>" ${where}${env} --orphan`;
}

const UNKNOWN = "알 수 없음";

function describeAmount(item) {
  if (item.total === undefined) return UNKNOWN;
  return `${item.total} ${item.currency ?? ""}`.trimEnd();
}

function describeSameTarget(item) {
  if (!item.target) return "확인 못 함";
  return item.sameTargetPaymentId ?? "없음";
}

function judgmentNote(item) {
  if (!item.target) return "대상을 읽을 수 없어 같은 대상의 기록을 확인하지 못했다. 취소 전에 문의 내역을 본다.";
  if (item.sameTargetPaymentId) {
    return `같은 대상에 이미 기록된 결제 ${item.sameTargetPaymentId}. 이중 결제로 보인다.`;
  }
  return "기록된 결제 없음: 결제만 되고 리포트가 안 열린 건일 수 있으니 취소 전에 문의 내역을 본다.";
}

/**
 * @param {{ range: { from: string, until: string }, checked: number, missing: object[], d1Target: object }} input
 * @returns {string[]} 출력할 줄 배열
 */
export function formatReport({ range, checked, missing, d1Target }) {
  const lines = [`대조 기간 ${range.from} ~ ${range.until}: 포트원 결제 완료 ${checked}건을 D1 과 맞춰 봤다.`];
  if (missing.length === 0) {
    lines.push("D1 에 없는 결제가 없다.");
    return lines;
  }

  lines.push(`D1 에 없는 결제가 ${missing.length}건 있다.`);
  lines.push("결제 아이디 | 금액 | 채널 | 결제 시각 | 대상 | 같은 대상에 기록된 결제");
  for (const item of missing) {
    const target = item.target ? `${item.target.productId} / ${item.target.targetId}` : "읽을 수 없음";
    lines.push(
      [item.paymentId, describeAmount(item), item.channelType ?? UNKNOWN, item.paidAt ?? UNKNOWN, target, describeSameTarget(item)].join(" | "),
    );
  }

  for (const item of missing) {
    const command = orphanCommand(item.paymentId, d1Target);
    lines.push("");
    lines.push(`[${item.paymentId}] ${judgmentNote(item)}`);
    lines.push(command ? `  ${command}` : "  결제 아이디 형식이 맞지 않아 명령 예시를 만들지 않는다.");
  }

  lines.push("");
  lines.push("명령 예시의 \"<사유>\" 는 문의 내용에 맞게 고쳐 쓴다.");
  lines.push("dry-run 으로 계획을 먼저 보고 맞으면 --execute 를 붙인다. 이 스크립트는 취소하지 않는다.");
  return lines;
}
