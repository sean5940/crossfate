"use client";

/**
 * 뽑기 화면 페이지 보기 이벤트다 (ADR-0056 2.6·6절). 라우트 `page.tsx` 가 한 번 그린다. 결과·공유 페이지에는 두지 않는다.
 *
 * 아직 스텁이다. 주소는 빈 글을 내고 이벤트는 보내지 않는다. 어디서도 아직 그리지 않는다. 몸체는 뒤 task 가 채운다.
 */

/** 이벤트에 실을 페이지 주소다. 스텁이라 빈 글을 낸다. */
export function omikujiPageLocation(href: string): string {
  void href;
  return "";
}

/** 마운트 때 페이지 보기 이벤트를 한 번 보낸다. 스텁이라 아무것도 보내지 않는다. */
export function OmikujiPageViewTracker(): null {
  return null;
}
