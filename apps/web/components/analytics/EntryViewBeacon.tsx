"use client";

/**
 * 세션 첫 화면의 유입 길을 동의한 세션에 한 번 보내는 비콘이다 (ADR-0076 2.5·6절). 보이는 요소가 없다.
 * 루트 레이아웃이 `ConsentProvider` 안에 한 번 그린다.
 * 탭 저장소는 동의한 뒤에만 읽고 쓴다. 동의를 기다리는 동안 첫 화면 값은 메모리에만 둔다.
 */
import { useEffect } from "react";

import { trackEvent } from "@/lib/analytics/client";
import { getConsent, subscribeConsent } from "@/lib/analytics/consent-client";
import { ENTRY_VIEW_SESSION_KEY, entryBeaconStep, entryViewParams, type EntryViewParams } from "@/lib/analytics/entry-source";

type SessionMark = Pick<Storage, "getItem" | "setItem">;

export interface EntryViewBeaconProps {
  /** 시험이 넣는 저장소다. 기본은 `window.sessionStorage` 다. */
  storage?: SessionMark | null;
  /** 시험이 넣는 주소 읽기다. 기본은 `location.href` 와 `document.referrer` 다. */
  read?: () => { href: string; referrer: string };
}

/**
 * 이 문서의 첫 화면 값과 보낼지 정했는지다. 언어가 바뀌면 루트 레이아웃이 다시 마운트되므로 컴포넌트 밖에 둔다.
 * 첫 화면 값이 undefined 면 아직 읽지 않은 것이다.
 */
let firstPage: EntryViewParams | null | undefined;
let settled = false;

const readDocument = () => ({ href: location.href, referrer: document.referrer });

export function EntryViewBeacon({ storage, read = readDocument }: EntryViewBeaconProps): null {
  useEffect(() => {
    if (settled) return;
    if (firstPage === undefined) firstPage = entryViewParams(read());
    const params = firstPage;

    const step = () => {
      if (settled) return;
      const consent = getConsent();
      const alreadySent = consent === "granted" && wasSent(storage);
      const action = entryBeaconStep({ consent, alreadySent, params });
      if (action === "wait") return;
      settled = true;
      if (action === "drop" || params === null) return;
      markSent(storage);
      trackEvent("entry_view", params);
    };

    step();
    return subscribeConsent(step);
  }, [storage, read]);

  return null;
}

/** 저장소 접근 자체가 던지는 브라우저가 있어 부르는 쪽이 try 안에서 쓴다. */
function markStore(storage: SessionMark | null | undefined): SessionMark | null {
  return storage === undefined ? window.sessionStorage : storage;
}

function wasSent(storage: SessionMark | null | undefined): boolean {
  try {
    return (markStore(storage)?.getItem(ENTRY_VIEW_SESSION_KEY) ?? null) !== null;
  } catch {
    return false;
  }
}

function markSent(storage: SessionMark | null | undefined): void {
  try {
    markStore(storage)?.setItem(ENTRY_VIEW_SESSION_KEY, "1");
  } catch {
    // 저장소가 막혀 있으면 이 문서 안에서만 한 번을 지킨다.
  }
}
