/**
 * 같은 결과를 다시 볼 때 해가 바뀌어 유형이 달라졌는지 브라우저 안에서 견준다. 구현 전 스텁이다(ADR-0027 6절).
 * 판정은 순수 함수이고 저장소는 주입받는다.
 */
import type { TypeKey } from "@crossfate/axes";

export const TYPE_SEEN_STORAGE_KEY = "cf.resultTypeSeen";
export const TYPE_SEEN_MAX_ENTRIES = 200;

export interface TypeSeenRecord {
  typeKey: TypeKey;
  kstYear: number;
}

/** 읽기·쓰기에 실패하면 읽기는 null 을 내고 쓰기는 조용히 넘어간다. 예외를 던지지 않는다. */
export interface TypeSeenStore {
  read(): Readonly<Record<string, TypeSeenRecord>> | null;
  write(records: Readonly<Record<string, TypeSeenRecord>>): void;
}

/** 로캘 앞머리를 뗀 `/result/<id>` 를 낸다. */
export function resultPathKey(pathname: string): string {
  void pathname;
  return "";
}

export function typeChangeFlag(input: {
  pathKey: string;
  typeKey: TypeKey;
  now: Date;
  store: TypeSeenStore;
}): "true" | "false" {
  void input;
  return "false";
}

export function localStorageTypeSeenStore(): TypeSeenStore {
  return {
    read: () => null,
    write: () => {},
  };
}
