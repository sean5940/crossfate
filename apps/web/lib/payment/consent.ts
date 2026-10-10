/**
 * 청약철회 동의 시각의 서명된 증거.
 *
 * 확인 칸을 받는 요청(`unlockReport`)과 구매를 기록하는 요청(브라우저 확인·모바일 복귀·웹훅)은
 * 서로 다르다. 그래서 서버가 잡은 시각에 서명을 붙여 결제창 `customData` 에 싣는다. 기록하는 쪽은
 * 포트원에서 조회한 결제에서 서명을 확인하며 시각을 읽는다. 브라우저는 값을 나를 뿐 만들지 못한다.
 *
 * 서명 대상에 결제 아이디·상품·대상을 함께 넣어, 한 결제에서 얻은 증거를 다른 결제나 다른
 * 대상으로 옮겨 붙일 수 없다. 키는 포트원 API 비밀을 그대로 쓰므로 메시지 맨 앞에 용도 접두사를
 * 붙여 다른 서명과 값이 겹치지 않게 한다. Web Crypto 만 쓴다(Workers 에서 `node:crypto` 는 쓰지
 * 않는다). 서명값과 비밀은 로그에 싣지 않는다.
 */

import type { ProductId } from "@crossfate/narrate";

import { decodeCustomData, type PortonePayment } from "./verify";

/** 서명 메시지 맨 앞에 붙이는 용도 접두사. 같은 비밀로 만드는 다른 서명과 구분한다. */
const CONTEXT = "crossfate-consent-v1";

/** HMAC-SHA256 32바이트를 소문자 16진수로 쓴 모양. */
const SIGNATURE_PATTERN = /^[0-9a-f]{64}$/;

export interface ConsentEvidence {
  paymentId: string;
  productId: ProductId;
  targetId: string;
  /** 서버가 확인 칸을 받은 시각(ISO). */
  consentedAt: string;
}

function importKey(secret: string): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"],
  );
}

/** 구분자 문자열을 이어 붙이면 필드 경계가 모호해지므로 JSON 배열로 만든다. */
function messageOf({ paymentId, productId, targetId, consentedAt }: ConsentEvidence) {
  return new TextEncoder().encode(
    JSON.stringify([CONTEXT, paymentId, productId, targetId, consentedAt]),
  );
}

function hexToBytes(hex: string) {
  return Uint8Array.from({ length: hex.length / 2 }, (_, i) =>
    parseInt(hex.slice(i * 2, i * 2 + 2), 16),
  );
}

/** 결제창에 싣는 `customData` 문자열. 기존 `p`·`t` 에 시각 `c` 와 서명 `s` 를 더한다. */
export async function encodeConsentCustomData(
  secret: string,
  evidence: ConsentEvidence,
): Promise<string> {
  const key = await importKey(secret);
  const signature = await crypto.subtle.sign("HMAC", key, messageOf(evidence));
  const hex = Array.from(new Uint8Array(signature), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
  return JSON.stringify({
    p: evidence.productId,
    t: evidence.targetId,
    c: evidence.consentedAt,
    s: hex,
  });
}

/**
 * 조회한 결제에 실린 동의 시각을 서명을 확인하고 읽는다. 읽지 못하면 null.
 *
 * 증거는 부가 기록이라 이 함수는 어떤 입력에도 던지지 않는다. 돈을 낸 사용자의 결제 확인이
 * 증거 때문에 막히면 안 된다. 구매를 기록할지는 `verifyPayment` 가 먼저 정하고 이 함수는 그
 * 다음에 부른다.
 */
export async function readConsentedAt(
  secret: string,
  payment: PortonePayment,
): Promise<string | null> {
  const raw = payment.customData;
  const custom = decodeCustomData(raw);
  if (!custom || typeof raw !== "string" || typeof payment.id !== "string") return null;

  try {
    // decodeCustomData 는 p·t 만 돌려주므로 c·s 는 한 번 더 읽는다.
    const { c, s } = JSON.parse(raw) as { c?: unknown; s?: unknown };
    if (typeof c !== "string" || typeof s !== "string" || !SIGNATURE_PATTERN.test(s)) return null;

    const key = await importKey(secret);
    const valid = await crypto.subtle.verify(
      "HMAC",
      key,
      hexToBytes(s),
      messageOf({ paymentId: payment.id, ...custom, consentedAt: c }),
    );
    return valid ? c : null;
  } catch {
    // c·s 를 읽거나 키를 만들다 던져도(비밀이 빈 경우 등) 결제 확인은 막지 않고 증거만 비운다.
    return null;
  }
}
