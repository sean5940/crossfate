/** 친 이름의 한글이다. 적는 법이 둘 이상이면 고르게 한다. 점수를 본 뒤에는 내밀지 않는다. */
import type { JSX } from "react";

import { KR_BRAND, KR_CAPTION } from "@/components/newyear/kr-ui";
import type { NameMatchDeskCopy } from "@/content/name-match";
import type { NameGuess } from "@/lib/name-match/to-hangul";

import { nameKey } from "./keys";

export function HangulPicks({
  copy,
  guess,
  picked,
  onPick,
  uxKey,
}: {
  copy: NameMatchDeskCopy["desk"];
  /** 아직 친 것이 없으면 null 이다. */
  guess: NameGuess | null;
  picked: number;
  onPick: (at: number) => void;
  uxKey: string;
}): JSX.Element {
  // 고른 후보를 어떻게 읽었는지 밝힌다. 목록에서 찾은 것은 밝힐 말이 없다.
  const how = guess?.ok ? (guess.by[picked] ?? guess.by[0]) : undefined;
  const note = how === "sound" ? copy.abroad?.sounded : how === "korean" ? copy.abroad?.korean : how === "hanja" ? copy.abroad?.hanja : undefined;
  return (
    // 치는 동안 아래 단추가 밀리지 않게 자리를 비워 둔다.
    <div role="status" className="mt-1.5 min-h-11">
      {guess === null || (!guess.ok && guess.fault === "empty") ? null : !guess.ok ? (
        <p className={KR_CAPTION}>{copy.faults[guess.fault]}</p>
      ) : (
        <>
          {guess.options.length === 1 ? (
            <p lang="ko" translate="no" data-ux-key={nameKey(uxKey)} className={`${KR_BRAND} flex min-h-11 items-center justify-center`}>
              {guess.options[0]}
            </p>
          ) : (
            <div role="group" aria-label={copy.abroad?.pick} data-ux-key={nameKey(uxKey)} className="flex flex-wrap gap-1.5">
              {guess.options.map((name, at) => (
                <button
                  key={name}
                  type="button"
                  lang="ko"
                  translate="no"
                  aria-pressed={at === picked}
                  onClick={() => onPick(at)}
                  className={`${KR_BRAND} min-h-11 flex-1 cursor-pointer px-1.5 whitespace-nowrap ${
                    at === picked ? "bg-(--kr-yeonchija) outline-2 outline-offset-[-2px] outline-(--kr-text) dark:bg-(--kr-ssuk-night)" : "outline-1 outline-offset-[-1px] outline-(--kr-seam-line)"
                  }`}
                >
                  {name}
                </button>
              ))}
            </div>
          )}
          {note === undefined ? null : <p className={`${KR_CAPTION} mt-0.5 text-center text-(--kr-text-muted)`}>{note}</p>}
        </>
      )}
    </div>
  );
}
