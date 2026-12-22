/**
 * 첫 화면 오늘의 운세 입구 조각이다 (ADR-0055 2.1·6절, ADR-0078 2.6). 훅이 없는 서버 컴포넌트다.
 * 한국어에서만 산통 정지 그림과 안내 문장, 입구 링크를 그린다. 다른 언어면 아무것도 그리지 않는다.
 * 링크는 테두리 버튼 모양이라 채운 개인 조각보다 약하게 보인다(UXDR-0051).
 */
import type { JSX } from "react";

import { KR_BODY, KR_SECONDARY_BUTTON } from "@/components/newyear/kr-ui";
import { SANTONG_SCENE } from "@/components/omikuji/santong-scene";
import { Patch, PatchGrid } from "@/components/ui/Patch";
import type { AppLocale } from "@/i18n/config";

import { HomeOmikujiEntryLink } from "./HomeOmikujiEntryLink";
import { homeJogakboCopy } from "./jogakbo-copy";
import { HOME_OMIKUJI_ENTRY_COPY_KO, HOME_OMIKUJI_ENTRY_UX_KEYS, homeOmikujiEntryHref, type HomeOmikujiEntryCopy } from "./omikuji-entry";

export interface HomeOmikujiEntryProps {
  locale: AppLocale;
  /** 기본값은 `HOME_OMIKUJI_ENTRY_COPY_KO` 다. */
  copy?: HomeOmikujiEntryCopy;
}

export function HomeOmikujiEntry({ locale, copy = HOME_OMIKUJI_ENTRY_COPY_KO }: HomeOmikujiEntryProps): JSX.Element | null {
  const href = homeOmikujiEntryHref(locale);
  if (href === null) return null;
  return (
    <PatchGrid columns={1}>
      <Patch tone="kr-yeonchija" weave>
        <div className="flex items-center gap-4">
          {/* eslint-disable-next-line @next/next/no-img-element -- 크기를 고정한 작은 정지 그림이라 이미지 최적화를 거치지 않는다 */}
          <img
            src={SANTONG_SCENE.fallback.still}
            alt={homeJogakboCopy(locale).santongAlt}
            width={72}
            height={128}
            loading="lazy"
            className="h-32 w-18 min-w-0 max-w-full object-contain"
          />
          <p data-ux-key={HOME_OMIKUJI_ENTRY_UX_KEYS.lead} className={`${KR_BODY} min-w-0 flex-1`}>
            {copy.lead}
          </p>
        </div>
        <HomeOmikujiEntryLink href={href} className={`${KR_SECONDARY_BUTTON} mt-4`}>
          {copy.link}
        </HomeOmikujiEntryLink>
      </Patch>
    </PatchGrid>
  );
}
