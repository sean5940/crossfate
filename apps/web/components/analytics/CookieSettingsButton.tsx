"use client";

/**
 * 쿠키 설정 단추. 누르면 페이지를 옮기지 않고 분석 동의 띠를 다시 연다.
 * 띠가 닫힌 뒤 포커스는 이 단추로 돌아온다.
 */
import { useAnalyticsConsent } from "./ConsentProvider";

export function CookieSettingsButton(props: {
  label: string;
  uxKey?: string;
  className?: string;
}) {
  const { openBanner } = useAnalyticsConsent();
  return (
    <button
      type="button"
      data-ux-key={props.uxKey ?? "ux.epic_20261102.05.cookie_settings"}
      className={props.className ?? "underline underline-offset-4 hover:text-[var(--color-gold)]"}
      onClick={(event) => openBanner(event.currentTarget)}
    >
      {props.label}
    </button>
  );
}
