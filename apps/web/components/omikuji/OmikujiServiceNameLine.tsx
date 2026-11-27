import type { ReactElement } from "react";

import { CALM_SERVICE_NAME_LINE } from "./calm";

/** 오미쿠지 화면 맨 위에 보일 서비스 이름이다 (ADR-0052 6절). */
export const OMIKUJI_SERVICE_NAME = "교차운세";

/** 서비스 이름 줄이다. 링크·제목이 아닌 글 한 줄이라 누르거나 초점을 받지 않는다 (ADR-0052 2.9). */
export function OmikujiServiceNameLine(): ReactElement {
  return <p className={CALM_SERVICE_NAME_LINE}>{OMIKUJI_SERVICE_NAME}</p>;
}
