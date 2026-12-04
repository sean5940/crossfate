/**
 * 렌더용 임시 worktree 에 두는 줄인 판이다. 골든 렌더 테스트가 쓰는 attempt·errorText·stubEnvs 만 원문과 같게 둔다.
 */

import { vi } from "vitest";

export type Attempt<T> = { ok: true; value: T; error: null } | { ok: false; value: null; error: unknown };

/** 동기·비동기 호출을 모두 받아 예외를 `{ ok: false, error }` 로 바꾼다. */
export async function attempt<T>(run: () => T | Promise<T>): Promise<Attempt<T>> {
  try {
    return { ok: true, value: await run(), error: null };
  } catch (error) {
    return { ok: false, value: null, error };
  }
}

/** 실패 메시지에 붙일 짧은 오류 설명이다. */
export function errorText(error: unknown): string {
  return error instanceof Error ? `${error.name}: ${error.message}` : String(error);
}

/** 환경값을 정한다. 값이 undefined 면 비운다. 끝에서 `vi.unstubAllEnvs()` 로 되돌린다. */
export function stubEnvs(values: Readonly<Record<string, string | undefined>>): void {
  for (const [key, value] of Object.entries(values)) {
    if (value === undefined) vi.stubEnv(key, undefined as unknown as string);
    else vi.stubEnv(key, value);
  }
}
