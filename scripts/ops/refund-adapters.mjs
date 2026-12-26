/**
 * 환불 스크립트가 바깥과 만나는 곳: 포트원 fetch 클라이언트, wrangler 로 부르는 D1, SQL 만들기.
 *
 * 포트원 조회 호출은 apps/web/lib/payment/portoneClient.ts 와 같은 주소·헤더 스킴이다.
 * .mjs 는 TS 를 import 할 수 없어 따로 썼으니 한쪽을 고치면 다른 쪽도 본다.
 * 포트원 취소 요청 본문과 wrangler 인자·출력 파싱은 실물로 확인하지 못했다.
 * 실물이 다르면 이 파일의 해당 부분만 고친다.
 */

import { execFile } from "node:child_process";
import { fileURLToPath } from "node:url";

import { explainClaimMiss, recordFromRow } from "./refund-decision.mjs";
import { PAYMENT_ID_PATTERN } from "./refund-rules.mjs";

export const PORTONE_BASE = "https://api.portone.io";
const AT_PATTERN = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/;
const CANCEL_STATUSES = ["SUCCEEDED", "REQUESTED", "FAILED"];
const WEB_APP_DIR = fileURLToPath(new URL("../../apps/web", import.meta.url));

function assertPaymentId(paymentId) {
  if (typeof paymentId !== "string" || !PAYMENT_ID_PATTERN.test(paymentId)) {
    throw new Error("결제 아이디 형식이 맞지 않는다.");
  }
}

export function selectPurchaseSql(paymentId) {
  assertPaymentId(paymentId);
  return `select * from purchases where payment_id = '${paymentId}';`;
}

/** d1.ts 의 markPurchaseRefunded 와 같은 의미다. 이미 환불 시각이 있으면 덮지 않는다. */
export function markRefundedSql(paymentId, at) {
  assertPaymentId(paymentId);
  if (typeof at !== "string" || !AT_PATTERN.test(at)) {
    throw new Error("환불 시각 형식이 맞지 않는다.");
  }
  return `update purchases set refunded_at = '${at}' where payment_id = '${paymentId}' and refunded_at is null returning *;`;
}

/** `Date` 를 toISOString 한 값으로 바꾸고 형식을 확인한다. 틀린 값은 SQL 에 넣지 않고 던진다. */
function isoLiteral(at) {
  const text = at instanceof Date && !Number.isNaN(at.getTime()) ? at.toISOString() : "";
  if (!AT_PATTERN.test(text)) throw new Error("시각 형식이 맞지 않는다.");
  return text;
}

// 아래 셋의 조건은 apps/web/server/purchases/d1-purchase-store.ts 의 같은 이름 메서드와 같다. 한쪽을 고치면 다른 쪽도 본다.

/** 열람·환불·처리 중 표시가 모두 비고 결제가 확인된 구매에만 처리 중 표시를 잡는다. */
export function claimRefundSql(paymentId, at) {
  assertPaymentId(paymentId);
  return `update purchases set refund_claimed_at = '${isoLiteral(at)}' where payment_id = '${paymentId}' and settled = 1 and opened_at is null and refunded_at is null and refund_claimed_at is null returning *;`;
}

/** 처리 중 표시가 있는 구매에만 환불 시각과 문의 접수 시각을 쓴다. */
export function completeRefundSql(paymentId, refundedAt, inquiryAt) {
  assertPaymentId(paymentId);
  return `update purchases set refunded_at = '${isoLiteral(refundedAt)}', refund_inquiry_at = '${isoLiteral(inquiryAt)}' where payment_id = '${paymentId}' and refund_claimed_at is not null returning *;`;
}

export function releaseRefundClaimSql(paymentId) {
  assertPaymentId(paymentId);
  return `update purchases set refund_claimed_at = null where payment_id = '${paymentId}' returning *;`;
}

/** 환불한 1,000원 소원지를 내리고 글을 지운다. apps/web/server/wish/d1-wish-store.ts 의 refund 와 같은 문장이다. */
export function takeWishDownSql(paymentId) {
  assertPaymentId(paymentId);
  return `update bell_paid_wishes set down_by = coalesce(down_by, 'refund'), body = null where payment_id = '${paymentId}' returning id;`;
}

/** 오류 메시지에는 상태 코드와 일반 설명만 담고 비밀은 담지 않는다. */
export function createPortoneClient({ apiSecret, fetchImpl = fetch }) {
  const headers = { Authorization: `PortOne ${apiSecret}` };

  return {
    async getPayment(id) {
      let response;
      try {
        response = await fetchImpl(`${PORTONE_BASE}/payments/${encodeURIComponent(id)}`, {
          headers,
          signal: AbortSignal.timeout(30000),
        });
      } catch {
        return { kind: "error", message: "네트워크 오류" };
      }
      if (response.status === 404) return { kind: "not_found" };
      if (!response.ok) return { kind: "error", message: `HTTP ${response.status}` };
      try {
        return { kind: "found", payment: await response.json() };
      } catch {
        return { kind: "error", message: "응답 본문을 읽을 수 없다" };
      }
    },

    /** 요청 꼴은 apps/web/server/refund/payment-canceller.ts 와 같다. 한쪽을 고치면 다른 쪽도 본다. */
    async cancelPayment(id, { reason, currentCancellableAmount }) {
      let response;
      try {
        response = await fetchImpl(`${PORTONE_BASE}/payments/${encodeURIComponent(id)}/cancel`, {
          method: "POST",
          headers: { ...headers, "Content-Type": "application/json" },
          body: JSON.stringify({ reason, requester: "ADMIN", currentCancellableAmount }),
          signal: AbortSignal.timeout(30000),
        });
      } catch {
        return { kind: "error", message: "네트워크 오류" };
      }
      if (!response.ok) return { kind: "error", message: `HTTP ${response.status}` };
      let body;
      try {
        body = await response.json();
      } catch {
        return { kind: "error", message: "응답 본문을 읽을 수 없다" };
      }
      const status = body?.cancellation?.status;
      if (!CANCEL_STATUSES.includes(status)) {
        return { kind: "error", message: "취소 응답의 상태를 읽을 수 없다" };
      }
      return { kind: "ok", status };
    },
  };
}

/**
 * 실패한 wrangler 의 오류를 다시 만든다. execFile 의 메시지에는 명령 전체가 들어 있어 소원 글이나 SQL 이 화면에 남는다.
 * wrangler 는 `--json` 일 때 까닭을 표준 출력에 `{ "error": { "text": … } }` 로 적는다.
 */
function wranglerFailure(error, stdout, sql) {
  let text;
  try {
    text = JSON.parse(stdout).error.text;
  } catch {
    // JSON 이 아니면 종료 코드만 알린다. 표준 출력을 그대로 옮기지 않는다.
  }
  const why = typeof text === "string" && text !== "" ? text.split(sql).join("(문장 생략)") : `종료 코드 ${error.code ?? error.signal ?? "모름"}`;
  return new Error(`wrangler 가 실패했다: ${why}`);
}

/** wrangler 와 npx(npm) 는 부른 명령을 저마다 기록 파일에 적는다. 그 줄에 SQL 이 들어 있어 두 기록을 모두 끈다. */
function defaultExec(file, args, options) {
  const env = { ...process.env, WRANGLER_WRITE_LOGS: "false", npm_config_logs_max: "0" };
  return new Promise((resolve, reject) => {
    execFile(file, args, { ...options, env, maxBuffer: 10 * 1024 * 1024 }, (error, stdout) => {
      if (error) reject(wranglerFailure(error, stdout, args[args.indexOf("--command") + 1]));
      else resolve(stdout);
    });
  });
}

/** wrangler d1 execute --json 의 출력에서 첫 문장의 결과 행을 꺼낸다. 실패를 알렸거나 모양이 다르면 던진다. */
export function parseWranglerResults(stdout) {
  let parsed;
  try {
    parsed = JSON.parse(stdout);
  } catch {
    throw new Error("wrangler 출력이 JSON 이 아니다.");
  }
  const first = Array.isArray(parsed) ? parsed[0] : undefined;
  if (!first || first.success !== true || !Array.isArray(first.results)) {
    throw new Error("wrangler 가 실패를 알렸거나 출력 모양이 다르다.");
  }
  return first.results;
}

export function createWranglerD1({ target, wranglerEnv = null, exec = defaultExec, cwd = WEB_APP_DIR }) {
  async function query(sql) {
    const args = [
      "--no-install",
      "wrangler",
      "d1",
      "execute",
      "DB",
      target === "local" ? "--local" : "--remote",
      ...(wranglerEnv ? ["--env", wranglerEnv] : []),
      "--command",
      sql,
      "--json",
    ];
    return parseWranglerResults(await exec("npx", args, { cwd }));
  }

  async function findByPaymentId(id) {
    return (await query(selectPurchaseSql(id)))[0] ?? null;
  }

  return {
    query,
    findByPaymentId,
    async markRefunded(id, at) {
      const updated = (await query(markRefundedSql(id, at)))[0];
      return updated ?? (await findByPaymentId(id));
    },
    /** 처리 중 표시를 잡으면 "claimed" 다. 갱신한 행이 없을 때만 다시 읽어 까닭을 판정한다. */
    async claimRefund(id, at) {
      if ((await query(claimRefundSql(id, at)))[0]) return "claimed";
      const row = await findByPaymentId(id);
      const miss = explainClaimMiss(row === null ? null : recordFromRow(row));
      if (miss === null) {
        // 두 문장 사이에 다른 요청이 상태를 바꾼 것이라 던진다. 다시 돌리면 된다.
        throw new Error(`결제 ${id} 의 처리 중 표시를 쓰지 못했는데 다시 읽으니 선점할 수 있는 상태다.`);
      }
      return miss;
    },
    /** 처리 중 표시가 없어 갱신하지 못했으면 null 이다. */
    async completeRefund(id, refundedAt, inquiryAt) {
      return (await query(completeRefundSql(id, refundedAt, inquiryAt)))[0] ?? null;
    },
    async releaseRefundClaim(id) {
      await query(releaseRefundClaimSql(id));
    },
    async takeWishDown(id) {
      await query(takeWishDownSql(id));
    },
    markRefundedSql,
    completeRefundSql,
    releaseRefundClaimSql,
    takeWishDownSql,
  };
}
