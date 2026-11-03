"use client";

/**
 * 분석 동의 배너. 지금은 몸체 없는 스텁이라 아무것도 그리지 않는다.
 */
import type { ConsentMessages } from "./messages";

export interface ConsentBannerProps {
  messages: ConsentMessages;
  privacyHref: string;
  onChoose(value: "granted" | "denied"): void;
}

export function ConsentBanner(props: ConsentBannerProps) {
  void props;
  return <></>;
}
