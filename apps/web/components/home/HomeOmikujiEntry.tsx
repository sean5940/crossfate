/**
 * 첫 화면 기능 카드 목록 다음에 두는 오늘의 운세 입구 묶음이다 (ADR-0055 2.1·6절). 훅이 없는 서버 컴포넌트다.
 * 한국어에서만 안내 문장과 입구 링크를 그린다. 다른 언어면 아무것도 그리지 않는다.
 * 채움·테두리·그림자 없이 본문 크기 글자 링크로 두어 주 행동 버튼보다 약하게 보이게 한다(UXDR-0051).
 */
import type { JSX } from "react";

import type { AppLocale } from "@/i18n/config";

import { HomeOmikujiEntryLink } from "./HomeOmikujiEntryLink";
import { HOME_OMIKUJI_ENTRY_COPY_KO, HOME_OMIKUJI_ENTRY_UX_KEYS, homeOmikujiEntryHref, type HomeOmikujiEntryCopy } from "./omikuji-entry";

export interface HomeOmikujiEntryProps {
  locale: AppLocale;
  /** 기본값은 `HOME_OMIKUJI_ENTRY_COPY_KO` 다. */
  copy?: HomeOmikujiEntryCopy;
}

const GROUP_CLASS = "mt-6 mb-5 flex min-w-0 flex-col";
const LEAD_CLASS = "text-sm leading-[1.6] break-keep text-[var(--color-muted)]";
/** 결과 화면 `LuckDeepEntry` 와 같은 보조 진입 링크 꼴이다(DESIGN.md `entry-link`). */
const LINK_CLASS =
  "inline-flex min-h-11 items-center self-start text-sm font-bold break-keep text-[var(--color-gold)] underline underline-offset-4";

export function HomeOmikujiEntry({ locale, copy = HOME_OMIKUJI_ENTRY_COPY_KO }: HomeOmikujiEntryProps): JSX.Element | null {
  const href = homeOmikujiEntryHref(locale);
  if (href === null) return null;
  return (
    <div className={GROUP_CLASS}>
      <p data-ux-key={HOME_OMIKUJI_ENTRY_UX_KEYS.lead} className={LEAD_CLASS}>
        {copy.lead}
      </p>
      <HomeOmikujiEntryLink href={href} className={LINK_CLASS}>
        {copy.link}
      </HomeOmikujiEntryLink>
    </div>
  );
}
