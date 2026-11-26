/**
 * 결제 전 궁합 화면 본문 (ADR-0029 6절). 서버 컴포넌트다.
 * 유형 카드 → 잠긴 점수 → 그해 궁합 문장 → 유료 안내 자리 → 보내기 상자 → 끝 요소(각자 결과 링크·지우기) 순서로 그린다.
 * 그해 궁합 문장은 6축 점수가 들어올 잠긴 점수와 유료 안내 자리 사이에 둔다.
 */
import type { JSX } from "react";

import { epicUxKey } from "@/components/checkout/ux-key";
import { TYPE_ART_FRAME_CLASS } from "@/components/type-art-frame";
import { TYPE_ART_UX_KEYS } from "@/components/type-art-ux-key";
import { card } from "@/components/ui";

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
      {typeCards}
      {lockedScore}
      {yearLine}
      {paidSlot}
      {shareBox}
      {tail}
    </>
  );
}

export interface LockedMatchPerson {
  name: string;
  typeName: string;
  /** 판 값이 붙은 유형 그림 주소(`typeArtSrcForArt`). 그대로 `src` 로 쓴다. */
  imageSrc: string;
}

/** 두 사람 유형 카드 묶음. 375px 에서도 두 열이고 유형 이름이 길면 줄을 바꾼다. */
export function LockedMatchTypeCards({ heading, people }: { heading: string; people: readonly LockedMatchPerson[] }): JSX.Element {
  return (
    <section data-ux-key={epicUxKey("07", "type_cards")}>
      <h2 data-ux-key={epicUxKey("07", "type_cards_heading")} className="font-display text-lg font-bold break-keep text-[var(--color-text)]">
        {heading}
      </h2>
      <ul className="mt-3 grid grid-cols-2 gap-3">
        {/* 두 사람 이름이 같을 수 있어 자리 순서를 key 로 쓴다. 목록은 늘 두 칸이고 순서가 바뀌지 않는다. */}
        {people.map((person, index) => (
          <li
            key={index}
            className={`flex flex-col items-center ${card} p-4 text-center`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={person.imageSrc}
              alt=""
              width={56}
              height={56}
              data-ux-key={TYPE_ART_UX_KEYS.matchArt}
              className={`h-14 w-14 ${TYPE_ART_FRAME_CLASS}`}
            />
            <p className="mt-2 text-[13px] break-keep text-[var(--color-muted)]">{person.name}</p>
            <p data-ux-key={TYPE_ART_UX_KEYS.matchName} className="mt-1 text-[14px] font-semibold break-keep text-[var(--color-text)]">
              {person.typeName}
            </p>
          </li>
        ))}
      </ul>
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
      data-ux-key={epicUxKey("07", "locked_score")}
      className="mt-6 flex items-center gap-4 rounded-2xl bg-[var(--color-ink-soft)] px-5 py-4"
    >
      <p className="shrink-0 font-display text-2xl font-bold text-[var(--color-muted)]">
        ??<span className="ml-0.5 text-[15px]">{points}</span>
      </p>
      <p data-ux-key={epicUxKey("07", "locked_score_note")} className="text-[14px] leading-relaxed break-keep text-[var(--color-text)]">
        {note}
      </p>
    </section>
  );
}
