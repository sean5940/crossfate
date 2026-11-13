"use client";

/**
 * 결과 화면을 볼 때 `result_view` 이벤트를 마운트마다 한 번 보낸다(ADR-0027 6절).
 * 동의가 허용일 때만 보낸다. 고르기 전이나 거부면 기다렸다가 허용하는 순간 한 번 보내고 그때까지 저장소를 읽지도 쓰지도 않는다.
 */
import { useEffect, useRef } from "react";

import type { TypeKey } from "@crossfate/axes";

import { trackEvent } from "@/lib/analytics/client";
import { getConsent, subscribeConsent } from "@/lib/analytics/consent-client";
import {
  localStorageTypeSeenStore,
  resultPathKey,
  typeChangeFlag,
  type TypeSeenStore,
} from "@/lib/analytics/type-change";

export interface ResultViewTrackerProps {
  typeKey: TypeKey;
  /** 시험이 넣는다. 빼면 브라우저 localStorage 를 쓴다. */
  store?: TypeSeenStore;
  /** 시험이 넣는다. 빼면 지금 시각을 쓴다. */
  now?: () => Date;
}

export function ResultViewTracker(props: ResultViewTrackerProps): null {
  const latest = useRef(props);
  const fired = useRef(false);

  useEffect(() => {
    latest.current = props;
  });

  useEffect(() => {
    const run = () => {
      // 개발 모드에서 효과가 두 번 돌아도 한 번만 보낸다
      if (fired.current) return;
      fired.current = true;
      try {
        const { typeKey, store, now } = latest.current;
        const flag = typeChangeFlag({
          pathKey: resultPathKey(window.location.pathname),
          typeKey,
          now: (now ?? (() => new Date()))(),
          store: store ?? localStorageTypeSeenStore(),
        });
        trackEvent("result_view", { type_key: typeKey, type_changed: flag });
      } catch {
        // 지표 전송 실패는 화면 동작에 영향을 주지 않는다
      }
    };

    if (getConsent() === "granted") {
      run();
      return;
    }
    return subscribeConsent((value) => {
      if (value === "granted") run();
    });
  }, []);

  return null;
}
