"use client";

import { useEffect } from "react";

/**
 * 주소의 `#` 가 `id` 와 같으면 처음 붙을 때 그 자리로 옮긴다.
 * 늦게 끼워지는 조각은 브라우저가 `#` 를 찾을 때 아직 문서에 없어 화면이 맨 위에 머문다.
 */
export function ScrollToHash({ id }: { id: string }): null {
  useEffect(() => {
    if (window.location.hash === `#${id}`) document.getElementById(id)?.scrollIntoView();
  }, [id]);
  return null;
}
