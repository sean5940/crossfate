/**
 * 유입 비콘을 jsdom 에 그리는 도우미다. TC-global-reach-10k-015·016·018·019 가 쓴다.
 *
 * 문서를 새로 여는 일은 모듈을 새로 불러 흉내 낸다. 비콘이 「이 문서에서 보냄」을 모듈 변수에 적어도 다음 문서로 새지 않는다.
 */

import { act, render } from "@testing-library/react";
import { vi } from "vitest";

import type { EntryViewBeaconProps } from "@/components/analytics/EntryViewBeacon";

import { React } from "../../epic-20261104/support/shared";
import cases from "../fixtures/entry-cases.json";

export interface Landing {
  href: string;
  referrer: string;
}

export function entryRow(row: string) {
  const found = cases.find((item) => item.row === row);
  if (found === undefined || found.expected === null) throw new Error(`entry-cases.json 에 값이 있는 ${row} 행이 없습니다`);
  return { href: found.href, referrer: found.referrer, expected: found.expected as Record<string, string> };
}

export interface CountedStorage {
  storage: NonNullable<EntryViewBeaconProps["storage"]>;
  calls: { get: number; set: number };
  read(key: string): string | null;
}

/** 부른 수를 세는 새 세션 저장소다. `failWrite` 이면 쓰기가 던진다. */
export function newStorage(failWrite = false): CountedStorage {
  const values = new Map<string, string>();
  const calls = { get: 0, set: 0 };
  return {
    storage: {
      getItem: (key) => {
        calls.get += 1;
        return values.get(key) ?? null;
      },
      setItem: (key, value) => {
        calls.set += 1;
        if (failWrite) throw new DOMException("저장 공간이 없습니다(시험 대역)", "QuotaExceededError");
        values.set(key, value);
      },
    },
    calls,
    read: (key) => values.get(key) ?? null,
  };
}

async function settle(): Promise<void> {
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 20));
  });
}

export interface OpenDocument {
  /** 같은 마운트에서 주소만 바꿔 다시 그린다. */
  moveTo(landing: Landing): Promise<void>;
  close(): void;
}

/** 새 문서를 열어 비콘을 그린다. */
export async function openDocument(first: Landing, storage: EntryViewBeaconProps["storage"]): Promise<OpenDocument> {
  vi.resetModules();
  const { EntryViewBeacon } = await import("@/components/analytics/EntryViewBeacon");
  const element = (landing: Landing) => {
    const { pathname, search } = new URL(landing.href);
    window.history.replaceState(null, "", `${pathname}${search}`);
    return React.createElement(EntryViewBeacon, { storage, read: () => landing });
  };
  const view = render(element(first));
  await settle();
  return {
    moveTo: async (landing) => {
      view.rerender(element(landing));
      await settle();
    },
    close: () => view.unmount(),
  };
}
