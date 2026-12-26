import { Fragment, type ReactNode } from "react";

import type { BirthCellSeasonView, MatchProfile } from "@crossfate/narrate";

import type { UiMessages } from "@/i18n/messages";

import { ROW_CLASS } from "./fortune-calendar/area-style";
import { KR_BODY, KR_BRAND, KR_CAPTION, KR_DISPLAY, KR_HEADLINE, KR_LABEL } from "./newyear/kr-ui";
import { TypeFace } from "./TypeFace";
import { patchClass } from "./ui/Patch";

type T = UiMessages["match"];

/** `art` 는 유형 그림 이름, `alt` 는 대체 글이다. */
interface MatchFace {
  art: string;
  alt: string;
}

/**
 * 일본어 말마디다. 히라가나 뒤에 한자나 가타카나가 오는 자리, 두 이름을 잇는 「と」 뒤, 조건을 말하는 「れば」 뒤에서 나눈다.
 * 한자 앞에 붙은 「お」 는 떼지 않는다.
 */
const JA_PHRASE = /(?:\u304a(?=[\u4e00-\u9fff]))?.*?(?:[\u3041-\u309f](?=[\u30a1-\u30fa\u4e00-\u9fff])|[\u30a1-\u30fc\u4e00-\u9fff]\u3068|\u308c\u3070|.$)/g;

/** 일본어 제목과 등급은 띄어 쓰지 않아 낱말 가운데서 줄이 바뀐다. 말마디 사이에서만 바뀌게 한다. 다른 언어의 글은 그대로 낸다. */
function byPhrase(text: string): ReactNode {
  const phrases = text.match(JA_PHRASE) ?? [];
  if (phrases.length < 2) return text;
  return (
    <span className="block text-balance [word-break:keep-all]">
      {phrases.map((phrase, i) => (
        <Fragment key={i}>
          {i > 0 && <wbr />}
          {phrase}
        </Fragment>
      ))}
    </span>
  );
}

/**
 * 궁합 점수와 총평. 궁합에서 사람들이 제일 먼저 보는 것이다.
 *
 * 점수 숫자와 게이지는 궁합 유료 항목이라 `scoreVisible` 이 거짓이면 그리지 않는다.
 * 제목·등급·총평은 값에 상관없이 그린다.
 */
export function MatchHero({
  profile,
  t,
  scoreVisible = true,
  faces,
}: {
  profile: MatchProfile;
  t: T;
  scoreVisible?: boolean;
  /** 제목과 같은 차례의 두 사람 그림이다. 점수가 보일 때만 그 옆에 놓는다. */
  faces?: readonly [MatchFace, MatchFace];
}) {
  const score = (
    <div className="mt-4 flex items-baseline gap-1">
      <span className={`${KR_DISPLAY} tabular-nums`}>{profile.score}</span>
      <span className={KR_LABEL}>{t.points}</span>
    </div>
  );
  // 띄어 쓰지 않는 중국어는 자리가 모자랄 때만 글자 사이에서 나뉜다.
  const grade = <p className={`${KR_BODY} mt-1 font-bold break-keep [overflow-wrap:anywhere]`}>{byPhrase(profile.grade)}</p>;

  return (
    <section data-ui="patch" className={patchClass("kr-yeonchija")}>
      <div>
        <p className={KR_CAPTION}>
          {t.heroEyebrow}
        </p>
        <h2 className={`${KR_HEADLINE} mt-1 break-keep`}>
          {byPhrase(profile.title)}
        </h2>

        {scoreVisible && faces ? (
          // 그림은 줄이지 않는다. 등급은 길어서 점수 옆이 아니라 아래에 한 줄을 다 쓴다.
          <div className="mt-2 flex items-end justify-between gap-3">
            {score}
            <div className="flex flex-none">
              {faces.map((face, i) => (
                <TypeFace key={i} art={face.art} alt={face.alt} size={80} />
              ))}
            </div>
          </div>
        ) : (
          scoreVisible && score
        )}
        {grade}

        {scoreVisible && (
          <div className="mt-3 h-2 overflow-hidden bg-(--kr-seam-line)">
            <div className="h-full bg-(--kr-text)" style={{ width: `${profile.score}%` }} />
          </div>
        )}
      </div>

      <div className={ROW_CLASS}>
        <p className={KR_BODY}>{profile.summary}</p>
      </div>
    </section>
  );
}

/** 두 사람이 각각 어떤 사람인지 나란히 보여준다. `cells` 는 `profile.people` 과 같은 차례의 별명이다. */
export function PeopleStrip({
  profile,
  cells = [],
}: {
  profile: MatchProfile;
  cells?: readonly (BirthCellSeasonView | null)[];
}) {
  const note = cells.find((cell) => cell !== null)?.basis;
  return (
    <section className="grid grid-cols-[repeat(2,minmax(0,1fr))] gap-[2px]">
      {profile.people.map((p, index) => (
        // 두 사람의 이름이 같을 수 있어 차례를 열쇠로 쓴다.
        <div key={index} data-ui="patch" className={patchClass("kr-saemosi")}>
          <p className={`${KR_CAPTION} [overflow-wrap:anywhere] text-(--kr-text-muted)`}>{p.name}</p>
          <p className={`${KR_BODY} mt-1 font-bold break-keep [overflow-wrap:anywhere]`}>
            {p.typeName}
          </p>
          {cells[index] && (
            <p data-birth-cell="season" className={`${KR_LABEL} mt-1 break-keep [overflow-wrap:anywhere]`}>
              {cells[index].name}
            </p>
          )}
          <p className={`${KR_LABEL} mt-2 font-normal!`}>
            {p.line}
          </p>
        </div>
      ))}
      {note && (
        <div data-ui="patch" className={`${patchClass("kr-saemosi")} col-span-2`}>
          <p data-birth-cell="season-basis" className={`${KR_CAPTION} break-keep text-(--kr-text-muted)`}>
            {note}
          </p>
        </div>
      )}
    </section>
  );
}

/** 관계를 오래 끌고 가기 위한 조언만 모아둔다. */
export function AdvicePanel({ items, t }: { items: string[]; t: T }) {
  if (items.length === 0) return null;

  return (
    <section data-ui="patch" className={patchClass("kr-yeonchija")}>
      <h2 className={`${KR_BRAND} break-keep`}>{t.adviceTitle}</h2>
      <p className={`${KR_LABEL} mt-1`}>
        {t.adviceIntro}
      </p>
      <ol className="mt-2">
        {items.map((a, i) => (
          <li key={a} className="flex gap-3 border-t border-(--kr-seam-line) py-3 first:border-t-0 last:pb-0">
            <span className={`${KR_BODY} font-bold`}>
              {i + 1}
            </span>
            <span className={`${KR_BODY} min-w-0`}>{a}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
