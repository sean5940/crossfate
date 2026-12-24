/**
 * 결제 전 궁합 화면 본문 (ADR-0029 6절). 서버 컴포넌트다.
 * 유형 카드 → 잠긴 점수 → 그해 궁합 문장 → 유료 안내 자리 → 보내기 상자 → 끝 요소(각자 결과 링크·지우기) 순서로 그린다.
 * 그해 궁합 문장은 6축 점수가 들어올 잠긴 점수와 유료 안내 자리 사이에 둔다.
 */
import type { JSX } from "react";

import { epicUxKey } from "@/components/checkout/ux-key";
import { KR_BODY, KR_BRAND, KR_CAPTION, KR_HEADLINE, KR_LABEL } from "@/components/newyear/kr-ui";
import { TYPE_ART_FRAME_CLASS } from "@/components/type-art-frame";
import { TYPE_ART_UX_KEYS } from "@/components/type-art-ux-key";
import { patchClass, PatchGrid } from "@/components/ui/Patch";

export interface LockedMatchBodyProps {
  typeCards: JSX.Element;
  lockedScore: JSX.Element;
  yearLine: JSX.Element | null;
  paidSlot: JSX.Element;
  shareBox: JSX.Element;
  tail: JSX.Element;
}

export function LockedMatchBody({ typeCards, lockedScore, yearLine, paidSlot, shareBox, tail }: LockedMatchBodyProps): JSX.Element {
  return (
    <>
      <PatchGrid columns={1}>
        {typeCards}
        {lockedScore}
        {yearLine}
        {paidSlot}
        {shareBox}
      </PatchGrid>
      {tail}
    </>
  );
}

export interface LockedMatchPerson {
  name: string;
  typeName: string;
  /** 태어난 계절과 띠로 지은 별명. 글이 없는 언어면 없다. */
  seasonName?: string;
  /** 판 값이 붙은 유형 그림 주소(`typeArtSrcForArt`). 그대로 `src` 로 쓴다. */
  imageSrc: string;
}

/** 두 사람 유형 카드 묶음. `note` 는 별명을 무엇으로 지었는지 밝히는 문장이다. 375px 에서도 두 열이고 유형 이름이 길면 줄을 바꾼다. */
export function LockedMatchTypeCards({ heading, people, note }: { heading: string; people: readonly LockedMatchPerson[]; note?: string }): JSX.Element {
  return (
    <section data-ui="patch" data-ux-key={epicUxKey("07", "type_cards")} className={patchClass("kr-saemosi")}>
      <h2 data-ux-key={epicUxKey("07", "type_cards_heading")} className={`${KR_BRAND} break-keep`}>
        {heading}
      </h2>
      <ul className="mt-4 grid grid-cols-[repeat(2,minmax(0,1fr))] gap-4">
        {/* 두 사람 이름이 같을 수 있어 자리 순서를 key 로 쓴다. 목록은 늘 두 칸이고 순서가 바뀌지 않는다. */}
        {people.map((person, index) => (
          <li key={index} className="flex min-w-0 flex-col items-center text-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={person.imageSrc}
              alt=""
              width={56}
              height={56}
              data-ux-key={TYPE_ART_UX_KEYS.matchArt}
              className={`h-14 w-14 ${TYPE_ART_FRAME_CLASS}`}
            />
            <p className={`${KR_CAPTION} mt-2 max-w-full break-keep [overflow-wrap:anywhere] text-(--kr-text-muted)`}>{person.name}</p>
            <p data-ux-key={TYPE_ART_UX_KEYS.matchName} className={`${KR_BODY} mt-1 max-w-full font-bold break-keep [overflow-wrap:anywhere]`}>
              {person.typeName}
            </p>
            {person.seasonName && (
              <p data-birth-cell="season" className={`${KR_LABEL} mt-1 max-w-full break-keep [overflow-wrap:anywhere]`}>
                {person.seasonName}
              </p>
            )}
          </li>
        ))}
      </ul>
      {note && (
        <p data-birth-cell="season-basis" className={`${KR_CAPTION} mt-4 break-keep text-(--kr-text-muted)`}>
          {note}
        </p>
      )}
    </section>
  );
}

/**
 * 잠긴 점수 한 줄. 궁합은 점수부터 유료라 숫자 자리를 비워 둔다. 값을 흐리게 그려 새지 않게 아무 값도 받지 않는다.
 * 빈칸이 주인공이 되지 않게 유형 카드보다 작게 둔다.
 */
export function LockedScoreCard({ points, note }: { points: string; note: string }): JSX.Element {
  return (
    <section
      data-ui="patch"
      data-ux-key={epicUxKey("07", "locked_score")}
      className={`${patchClass("kr-yeonchija")} flex! items-center gap-4`}
    >
      <p className={`${KR_HEADLINE} shrink-0`}>
        ??<span className="ml-0.5 text-[15px]">{points}</span>
      </p>
      <p data-ux-key={epicUxKey("07", "locked_score_note")} className={`${KR_BODY} min-w-0 break-keep`}>
        {note}
      </p>
    </section>
  );
}
