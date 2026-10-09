import { describe, expect, it } from "vitest";

import {
  encodeConsentCustomData,
  readConsentedAt,
  type ConsentEvidence,
} from "../payment/consent";
import { decodeCustomData, encodeCustomData, type PortonePayment } from "../payment/verify";

// 테스트용 가짜 값. 실제 비밀이 아니다.
const SECRET = "api-secret";

const EVIDENCE: ConsentEvidence = {
  paymentId: "pay-1",
  productId: "luck-deep",
  targetId: "abc",
  consentedAt: "2026-10-10T03:04:05.000Z",
};

/** 증거를 실은 customData 에서 키 하나만 다른 값으로 바꾼다. 서명은 그대로 둔다. */
function withField(customData: string, key: "p" | "t" | "c", value: string) {
  return JSON.stringify({ ...JSON.parse(customData), [key]: value });
}

describe("청약철회 동의 증거", () => {
  // 나머지 케이스가 null 을 기대하므로, 정상 증거는 시각이 나온다는 양성 대조가 필요하다.
  it("서명해 만든 증거를 같은 키로 읽으면 넣은 시각이 나온다", async () => {
    const customData = await encodeConsentCustomData(SECRET, EVIDENCE);

    const read = await readConsentedAt(SECRET, { id: EVIDENCE.paymentId, customData });

    expect(read).toBe(EVIDENCE.consentedAt);
  });

  // 시각을 바꿔 쓰면 서명이 맞지 않아야 한다. 서명 대상에서 시각이 빠지면 이 테스트가 먼저 깨진다.
  it("서명된 시각의 한 글자를 바꾸면 null 이다", async () => {
    const customData = await encodeConsentCustomData(SECRET, EVIDENCE);
    const tampered = withField(customData, "c", "2026-10-10T03:04:06.000Z");

    const read = await readConsentedAt(SECRET, { id: EVIDENCE.paymentId, customData: tampered });

    expect(read).toBeNull();
  });

  // 서명 대상에 결제 아이디·상품·대상이 각각 들어 있어야 다른 곳으로 옮겨 붙일 수 없다.
  // 한 필드가 서명 대상에서 빠져도 나머지 두 케이스는 통과하므로 필드마다 하나씩 둔다.
  it.each([
    {
      name: "다른 결제 아이디의 결제로",
      payment: (customData: string): PortonePayment => ({ id: "pay-2", customData }),
    },
    {
      name: "다른 상품으로",
      payment: (customData: string): PortonePayment => ({
        id: EVIDENCE.paymentId,
        customData: withField(customData, "p", "match-deep"),
      }),
    },
    {
      name: "다른 대상으로",
      payment: (customData: string): PortonePayment => ({
        id: EVIDENCE.paymentId,
        customData: withField(customData, "t", "def"),
      }),
    },
  ])("서명된 증거를 $name 옮기면 null 이다", async ({ payment }) => {
    const customData = await encodeConsentCustomData(SECRET, EVIDENCE);

    const read = await readConsentedAt(SECRET, payment(customData));

    expect(read).toBeNull();
  });

  // 비밀을 모르는 쪽이 만든 증거는 읽히지 않아야 한다. 비밀을 바꾼 뒤에 이전 비밀로 서명한 증거를 읽을 때도 같다.
  it("다른 키로 읽으면 null 이다", async () => {
    const customData = await encodeConsentCustomData(SECRET, EVIDENCE);

    const read = await readConsentedAt("other-secret", { id: EVIDENCE.paymentId, customData });

    expect(read).toBeNull();
  });

  // 증거를 못 읽는 결제는 흔하다(증거 없이 열린 결제창, 형식이 이상한 값). 던지지 않고 null 이어야
  // 결제 확인이 증거 때문에 막히지 않는다. 두 행은 서로 다른 가드를 지울 때 던지는 입력이다.
  // 증거 없음은 c·s 를 확인하는 가드, JSON 이 아님은 customData 를 해석하는 가드다.
  // 서명이 없거나 모양이 틀린 값, 결제 아이디가 빈 값은 가드를 지워도 서명이 맞지 않아
  // 같은 null 이 나오므로 행으로 두지 않는다.
  it.each([
    {
      name: "증거 없음",
      payment: {
        id: EVIDENCE.paymentId,
        customData: encodeCustomData(EVIDENCE.productId, EVIDENCE.targetId),
      } satisfies PortonePayment,
    },
    {
      name: "JSON 이 아님",
      payment: { id: EVIDENCE.paymentId, customData: "{not json" } satisfies PortonePayment,
    },
  ])("증거를 읽을 수 없는 결제($name)는 던지지 않고 null 이다", async ({ payment }) => {
    await expect(readConsentedAt(SECRET, payment)).resolves.toBeNull();
  });

  // 비밀이 비면 키를 만들 때 던질 수 있다. 그래도 결제 확인이 막히면 안 된다.
  it("서명 키를 만들 수 없는 빈 비밀이어도 던지지 않고 null 이다", async () => {
    const customData = await encodeConsentCustomData(SECRET, EVIDENCE);

    await expect(
      readConsentedAt("", { id: EVIDENCE.paymentId, customData }),
    ).resolves.toBeNull();
  });

  // 증거를 더해도 기존 결제 판정(verifyPayment)이 쓰는 decodeCustomData 가 p·t 를 그대로 읽어야 한다.
  // 모르는 키(c·s) 때문에 결제가 거절되면 안 된다.
  it("증거를 실은 customData 에서도 기존 판정이 상품과 대상을 그대로 읽는다", async () => {
    const customData = await encodeConsentCustomData(SECRET, EVIDENCE);

    expect(decodeCustomData(customData)).toEqual({
      productId: EVIDENCE.productId,
      targetId: EVIDENCE.targetId,
    });
  });
});
