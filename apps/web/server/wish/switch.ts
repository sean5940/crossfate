/**
 * 1,000원 소원지를 지금 파는지 정하는 한 자리다. 화면과 API 와 물음과 답이 모두 `wishSale` 을 부른다.
 *
 * 꺼도 확정·환불·줄·한 장 화면·같이 빌기·신고·내리기·새벽 청소는 그대로 돈다. 그쪽은 이 함수를 부르지 않는다.
 * 값은 요청마다 읽는다. 문제가 나면 다시 배포하지 않고 비밀값만 바꿔 끈다.
 */
import type { PaymentConfig } from "@/lib/payment/config";
import { readPaymentConfig } from "@/lib/payment/env";
import { WISH_SALE_END, WISH_SALE_START } from "@/lib/wish/product";

/**
 * - `open`: 판다.
 * - `before`: 아직 팔지 않는다. 한국어가 아닌 화면도 여기다. 쓰기 화면은 없는 주소로 답한다.
 * - `off`: 파는 때인데 꺼 두었다.
 * - `ended`: 파는 때가 지났다.
 */
export type WishSale = "open" | "before" | "ended" | "off";

const valueOf = (value: string | undefined) => value?.trim().toLowerCase() ?? "";

/**
 * `WISH_SALES=test` 는 개발 서버에서만 뜻이 있다. 시험 결제 채널일 때만 파는 날을 기다리지 않는다.
 * 운영은 채널이 `LIVE` 라 이 값을 넣어도 켜지지 않는다.
 */
export function wishSale(locale: string, now: Date, config: PaymentConfig = readPaymentConfig()): WishSale {
  if (locale !== "ko") return "before";
  const value = valueOf(process.env.WISH_SALES);
  const testing = value === "test" && config.mode === "portone" && config.channelType === "TEST";
  if (!testing && now.getTime() < WISH_SALE_START.getTime()) return "before";
  if (now.getTime() >= WISH_SALE_END.getTime()) return "ended";
  return testing || (value === "on" && config.mode === "portone") ? "open" : "off";
}

/** 고쳐 쓴 글을 펴서 거는 일을 받는가. 운영자가 글을 읽을 수 없는 동안에는 이것만 끈다. */
export function isOwnOpenOn(): boolean {
  return valueOf(process.env.WISH_OWN_OPEN) === "on";
}
