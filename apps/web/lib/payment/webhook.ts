/**
 * 포트원 웹훅(Standard Webhooks 규격) 서명 검증과 본문 읽기.
 *
 * 서버 SDK 없이 Web Crypto 만 쓴다. 서명 대상은 `{id}.{timestamp}.{본문 원문}` 이고
 * 키는 `whsec_` 뒤 base64 를 해독한 값이다. 헤더 값은 `v1,<base64>` 가 공백으로
 * 여럿 이어질 수 있어 하나라도 맞으면 통과한다.
 */

/** 타임스탬프가 지금과 이 초를 넘게 벌어지면 거부한다. */
const TOLERANCE_SECONDS = 300;

const SECRET_PREFIX = "whsec_";

export interface WebhookHeaders {
  id: string | null;
  timestamp: string | null;
  signature: string | null;
}

function base64ToBytes(value: string): Uint8Array<ArrayBuffer> | null {
  try {
    const binary = atob(value);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  } catch {
    return null;
  }
}

export async function verifyWebhookSignature(
  secret: string,
  rawBody: string,
  headers: WebhookHeaders,
  nowSeconds: number,
): Promise<boolean> {
  const { id, timestamp, signature } = headers;
  if (!id || !timestamp || !signature) return false;

  if (!/^\d+$/.test(timestamp)) return false;
  if (Math.abs(nowSeconds - Number(timestamp)) > TOLERANCE_SECONDS) return false;

  const keyBytes = base64ToBytes(
    secret.startsWith(SECRET_PREFIX) ? secret.slice(SECRET_PREFIX.length) : secret,
  );
  if (!keyBytes) return false;

  const key = await crypto.subtle.importKey(
    "raw",
    keyBytes,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["verify"],
  );
  const signed = new TextEncoder().encode(`${id}.${timestamp}.${rawBody}`);

  for (const part of signature.split(" ")) {
    const [version, encoded] = part.split(",");
    if (version !== "v1" || !encoded) continue;
    const candidate = base64ToBytes(encoded);
    if (!candidate) continue;
    if (await crypto.subtle.verify("HMAC", key, candidate, signed)) return true;
  }
  return false;
}

/** 웹훅 본문의 상한(바이트). 포트원 웹훅은 수백 바이트라 넉넉하다. */
export const WEBHOOK_BODY_LIMIT = 64 * 1024;

/**
 * 본문을 글자로 읽되 `limit` 바이트를 넘으면 읽기를 멈추고 null 을 낸다.
 *
 * 서명 검증은 본문 전체를 HMAC 에 넣으므로, 크기를 먼저 막지 않으면 서명 없는 요청이
 * 메모리와 CPU 를 쓰게 만든다. Content-Length 는 속일 수 있어 읽는 동안에도 센다.
 */
export async function readLimitedBody(request: Request, limit: number): Promise<string | null> {
  const declared = Number(request.headers.get("content-length"));
  if (Number.isFinite(declared) && declared > limit) return null;
  if (!request.body) return "";

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let received = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    received += value.byteLength;
    if (received > limit) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }

  const joined = new Uint8Array(received);
  let offset = 0;
  for (const chunk of chunks) {
    joined.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder().decode(joined);
}

export interface WebhookPayload {
  kind: "paid" | "failed" | "cancelled" | "partial_cancelled";
  paymentId: string;
}

function kindOf(type: unknown): WebhookPayload["kind"] | null {
  switch (type) {
    case "Transaction.Paid":
      return "paid";
    case "Transaction.Failed":
      return "failed";
    case "Transaction.Cancelled":
      return "cancelled";
    case "Transaction.PartialCancelled":
      return "partial_cancelled";
    default:
      return null;
  }
}

/**
 * 결제 완료·실패·취소·부분 취소 웹훅이면 확인할 결제 아이디를 종류와 함께 낸다.
 * 본문은 믿지 않고 아이디만 쓴다. 그 밖의 type 이나 모양은 null 이고 호출한 쪽이
 * 200 으로 넘긴다.
 */
export function parseWebhookPayload(rawBody: string): WebhookPayload | null {
  let body: unknown;
  try {
    body = JSON.parse(rawBody);
  } catch {
    return null;
  }
  if (typeof body !== "object" || body === null) return null;
  const { type, data } = body as { type?: unknown; data?: unknown };
  const kind = kindOf(type);
  if (!kind) return null;
  if (typeof data !== "object" || data === null) return null;
  const { paymentId } = data as { paymentId?: unknown };
  return typeof paymentId === "string" && paymentId !== "" ? { kind, paymentId } : null;
}
