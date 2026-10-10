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

function defaultExec(file, args, options) {
  return new Promise((resolve, reject) => {
    execFile(file, args, { ...options, maxBuffer: 10 * 1024 * 1024 }, (error, stdout) => {
      if (error) reject(error);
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
    markRefundedSql,
  };
}
