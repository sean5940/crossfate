/**
 * 열어보기 화면의 문구 모음이다 (ADR-0001 6절 `OpenStepMessages`·`OPEN_STEP_MESSAGES_KO`·`getOpenStepMessages`).
 *
 * 지금은 스텁이다. 여섯 칸이 모두 빈 문자열이다. 실제 문구는 메시지 사전을 만드는 task 가 채운다.
 * `getOpenStepMessages` 는 로캘과 상관없이 `OPEN_STEP_MESSAGES_KO` 를 돌려준다.
 */

/* eslint-disable @typescript-eslint/no-unused-vars -- 스텁이다. 구현 task 가 인자를 쓰면 이 줄을 지운다 */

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

/** 구현 task 는 메시지 사전의 `openStep.*` 를 읽고 없는 로캘은 ko 로 돌린다. */
export function getOpenStepMessages(locale: string): OpenStepMessages {
  return OPEN_STEP_MESSAGES_KO;
}
