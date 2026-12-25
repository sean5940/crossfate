/**
 * 같은 결과를 다시 볼 때 해가 바뀌어 유형이 달라졌는지 브라우저 안에서 견준다(ADR-0027 6절).
 * 판정은 순수 함수이고 저장소는 주입받는다.
 */
import { kstYear } from "@crossfate/axes";
import type { TypeKey } from "@crossfate/axes";

import { SUPPORTED_LOCALES } from "@/i18n/config";

import { ANALYTICS_STORAGE_KEYS } from "./storage-keys";

export const TYPE_SEEN_STORAGE_KEY = ANALYTICS_STORAGE_KEYS.typeSeen;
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
  const path = pathname.split(/[?#]/)[0] ?? "";
  const parts = path.split("/");
  if (parts[1] !== undefined && (SUPPORTED_LOCALES as readonly string[]).includes(parts[1])) {
    parts.splice(1, 1);
  }
  return parts.join("/");
}

/**
 * 앞서 본 해가 지금보다 이르고 유형이 다를 때만 'true' 다. 판정 뒤에는 이번에 본 유형과 해를 가장 최근 기록으로 남긴다.
 * 읽기가 null 이어도 쓰기는 시도한다. 쓰기가 던져도 판정은 그대로 낸다.
 */
export function typeChangeFlag(input: {
  pathKey: string;
  typeKey: TypeKey;
  now: Date;
  store: TypeSeenStore;
}): "true" | "false" {
  const { pathKey, typeKey, now, store } = input;
  const year = kstYear(now);
  let records: Readonly<Record<string, TypeSeenRecord>> = {};
  try {
    records = store.read() ?? {};
  } catch {
    records = {};
  }

  const previous = records[pathKey];
  const changed = previous !== undefined && previous.kstYear < year && previous.typeKey !== typeKey;

  const next: Record<string, TypeSeenRecord> = { ...records };
  delete next[pathKey];
  next[pathKey] = { typeKey, kstYear: year };
  const paths = Object.keys(next);
  for (const stale of paths.slice(0, Math.max(0, paths.length - TYPE_SEEN_MAX_ENTRIES))) {
    delete next[stale];
  }
  try {
    store.write(next);
  } catch {
    // 저장소를 쓰지 못해도 이번 판정은 그대로 낸다.
  }
  return changed ? "true" : "false";
}

function isTypeSeenRecord(value: unknown): value is TypeSeenRecord {
  if (typeof value !== "object" || value === null) return false;
  const record = value as Record<string, unknown>;
  return typeof record.typeKey === "string" && typeof record.kstYear === "number";
}

export function localStorageTypeSeenStore(): TypeSeenStore {
  return {
    read: () => {
      try {
        const raw = window.localStorage.getItem(TYPE_SEEN_STORAGE_KEY);
        if (raw === null) return {};
        const parsed: unknown = JSON.parse(raw);
        if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) return null;
        const records: Record<string, TypeSeenRecord> = {};
        for (const [path, value] of Object.entries(parsed)) {
          if (isTypeSeenRecord(value)) records[path] = { typeKey: value.typeKey, kstYear: value.kstYear };
        }
        return records;
      } catch {
        return null;
      }
    },
    write: (records) => {
      try {
        window.localStorage.setItem(TYPE_SEEN_STORAGE_KEY, JSON.stringify(records));
      } catch {
        // 사생활 보호 모드나 용량 초과로 쓰지 못해도 넘어간다.
      }
    },
  };
}
