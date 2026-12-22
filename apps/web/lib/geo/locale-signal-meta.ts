/**
 * 언어 신호를 HTML 응답의 `<head>` 끝에 meta 한 줄로 싣는다(ADR-0074 6절).
 * `worker.ts` 는 빌드 산출물을 import 해 시험이 부르지 못하므로 함수를 여기 둔다.
 */
import type { LocaleSignal } from "../../i18n/locale-route";

/** HTML 이 아니거나 신호가 null 이면 받은 응답 그대로다. 지금은 스텁이라 늘 그대로 돌려준다. */
export function injectLocaleSignalMeta(response: Response, signal: LocaleSignal | null): Response {
  void signal;
  return response;
}
