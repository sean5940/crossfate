import type { ReactElement } from "react";

/** 오미쿠지 화면 맨 위에 보일 서비스 이름이다 (ADR-0052 6절). */
export const OMIKUJI_SERVICE_NAME = "교차운세";

/** 서비스 이름 줄이다. 스텁이라 글 없는 문단을 낸다. 클래스와 글은 TASK-2 가 채운다. */
export function OmikujiServiceNameLine(): ReactElement {
  return <p />;
}
