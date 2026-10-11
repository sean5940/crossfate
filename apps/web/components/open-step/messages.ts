/* eslint-disable @typescript-eslint/no-unused-vars -- 스텁: 구현이 인자를 쓰면 이 줄을 지운다 */
/**
 * 열어보기 단계 화면의 문구.
 *
 * 여섯 칸은 목차 제목(`tocHeading`)과 안내(`notice`)와 버튼(`openButton`)과 여는 중
 * 표시(`opening`)와 서버 오류(`errorServer`)와 네트워크 오류(`errorOffline`)다.
 * 한국어 값은 UXDR-0002 2절 표와 글자 그대로 같아야 한다. 메시지 사전에서는
 * `apps/web/i18n/ko/ui.json` 의 최상위 `openStep` 객체를 읽는다.
 *
 * 클라이언트 컴포넌트는 이 파일에서 `OpenStepMessages` 타입만 가져간다. 사전을 읽는
 * `getOpenStepMessages` 는 서버 페이지가 불러 결과를 prop 으로 넘긴다.
 *
 * 이 파일은 스텁이다. 여섯 칸이 모두 빈 문자열이고 `getOpenStepMessages` 는 로캘과
 * 상관없이 이 상수를 돌려준다. 메시지 사전에 문구를 넣는 일은 구현 task 가 맡는다.
 */

export interface OpenStepMessages {
  tocHeading: string;
  notice: string;
  openButton: string;
  opening: string;
  errorServer: string;
  errorOffline: string;
}

export const OPEN_STEP_MESSAGES_KO: OpenStepMessages = {
  tocHeading: "",
  notice: "",
  openButton: "",
  opening: "",
  errorServer: "",
  errorOffline: "",
};

/** 메시지 사전의 `openStep.*` 를 읽어야 한다. 사전에 없는 로캘은 한국어를 쓴다. */
export function getOpenStepMessages(locale: string): OpenStepMessages {
  return OPEN_STEP_MESSAGES_KO;
}
