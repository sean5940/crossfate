// TASK-0a 스텁. 몸체는 구현 task 가 채운다(ADR-0016 6절).
import "server-only";

export interface CreatorCheck {
  isCreator(resultId: string, cookieHeader: string | null): Promise<boolean>;
}

export function getCreatorCheck(): CreatorCheck {
  return { isCreator: async () => false };
}

export function creatorCookieHeader(_resultIds: readonly string[]): Promise<string> {
  return Promise.resolve("");
}
