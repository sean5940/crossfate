/**
 * 첫 화면 기능 카드 목록 다음에 두는 오늘의 운세 입구 묶음이다 (ADR-0055 6절). 훅이 없는 서버 컴포넌트다.
 *
 * TASK-0a 판: 스텁이라 늘 null 이고 `HomeDashboard` 에도 아직 꽂지 않는다.
 * TASK-1 이 `homeOmikujiEntryHref(locale)` 가 주소를 낼 때 안내 `p` 와 `HomeOmikujiEntryLink` 를 그리게 채운다.
 */
import type { JSX } from "react";

import type { AppLocale } from "@/i18n/config";

import type { HomeOmikujiEntryCopy } from "./omikuji-entry";

export interface HomeOmikujiEntryProps {
  locale: AppLocale;
  /** 기본값은 `HOME_OMIKUJI_ENTRY_COPY_KO` 다. */
  copy?: HomeOmikujiEntryCopy;
}

export function HomeOmikujiEntry(props: HomeOmikujiEntryProps): JSX.Element | null {
  void props;
  return null;
}
