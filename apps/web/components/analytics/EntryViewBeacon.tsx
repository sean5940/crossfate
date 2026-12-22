"use client";

/**
 * 세션 첫 화면의 유입 길을 동의한 세션에 한 번 보내는 비콘이다 (ADR-0076 2.5·6절).
 * 지금은 스텁이라 아무것도 보내지 않고 레이아웃에도 두지 않았다.
 */
export interface EntryViewBeaconProps {
  /** 시험이 넣는 저장소다. 기본은 `window.sessionStorage` 다. */
  storage?: Pick<Storage, "getItem" | "setItem"> | null;
  /** 시험이 넣는 주소 읽기다. 기본은 `location.href` 와 `document.referrer` 다. */
  read?: () => { href: string; referrer: string };
}

export function EntryViewBeacon(props: EntryViewBeaconProps): null {
  void props;
  return null;
}
