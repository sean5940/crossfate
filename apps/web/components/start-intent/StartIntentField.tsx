/**
 * 폼 안에 시작 표시를 싣는 숨은 칸. 지금은 몸체 없는 스텁이라 아무것도 그리지 않는다.
 */
import type { StartIntent } from "@/lib/start-intent";

export function StartIntentField(props: { intent: StartIntent | null }): null {
  void props;
  return null;
}
