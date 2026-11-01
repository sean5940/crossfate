// TASK-0a 스텁. 몸체는 구현 task 가 채운다(ADR-0016 6절).
import "server-only";

export function readRequestCookieHeader(): Promise<string | null> {
  return Promise.resolve(null);
}
