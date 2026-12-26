/**
 * 폼 안에 시작 표시를 싣는 숨은 칸. 제출 처리기가 이 값을 읽어 넘어갈 주소를 정한다.
 */
import { START_INTENT_PARAM, type StartIntent } from "@/lib/start-intent";

export function StartIntentField({ intent }: { intent: StartIntent | null }) {
  if (intent === null) return null;
  return <input type="hidden" name={START_INTENT_PARAM} value={intent} />;
}
