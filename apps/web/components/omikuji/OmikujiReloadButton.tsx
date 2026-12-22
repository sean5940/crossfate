"use client";

/**
 * 지금 주소를 다시 부르는 버튼이다. 결과 오류 상태(`OmikujiResultNotFound`)가 서버 컴포넌트라 누르는 부분만 떼어 냈다.
 * `reload` 는 시험이 바꿔 끼우는 자리다. jsdom 의 `location.reload` 는 바꿀 수 없다.
 */

import type { JSX } from "react";

export function OmikujiReloadButton(props: { label: string; uxKey: string; className: string; reload?: () => void }): JSX.Element {
  const { label, uxKey, className, reload = () => window.location.reload() } = props;
  return (
    <button type="button" data-ux-key={uxKey} onClick={() => reload()} className={className}>
      {label}
    </button>
  );
}
