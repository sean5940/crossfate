/* eslint-disable @typescript-eslint/no-unused-vars -- 스텁: 구현이 인자를 쓰면 이 줄을 지운다 */
/**
 * 열어보기 단계 화면 요소의 UX Key.
 *
 * 키는 `ux.open_to_unlock.<NN>.<element>` 꼴이다. `NN` 은 화면 번호로 결과 페이지가
 * `01` 이고 궁합 페이지가 `02` 다. 요소는 `data-ux-key` 속성(`UX_KEY_ATTR`)에 단다.
 * 약관 페이지(`03`)의 절은 별도 컴포넌트가 키를 직접 쓰므로 여기에 없다.
 *
 * 이 파일은 클라이언트 번들에 들어가므로 서버 모듈은 `import type` 으로만 가져온다.
 *
 * 이 파일은 스텁이다. `uxKey` 는 빈 문자열을 `screenOf` 는 `01` 을 돌려준다.
 * 시험이 `uxKey` 로 선택자를 만들면 `data-ux-key=""` 가 되어 빈 속성 값을 가진 요소에
 * 거짓으로 통과한다. 구현되기 전에는 키 글자를 직접 쓴다.
 */

import type { PremiumProduct } from "@/server/purchases/purchase-store";

export type OpenStepScreen = "01" | "02";

export type OpenStepElement =
  | "report_area"
  | "report_title"
  | "toc_heading"
  | "toc"
  | "toc_item"
  | "pre_open_notice"
  | "open_button"
  | "open_progress"
  | "open_error"
  | "section_title"
  | "section_body";

/** `ux.open_to_unlock.<NN>.<element>` 를 돌려줘야 한다. */
export function uxKey(screen: OpenStepScreen, element: OpenStepElement): string {
  return "";
}

export const UX_KEY_ATTR = "data-ux-key";

/** `luck-deep` 은 `01` 이고 `match-deep` 은 `02` 여야 한다. */
export function screenOf(product: PremiumProduct): OpenStepScreen {
  return "01";
}
