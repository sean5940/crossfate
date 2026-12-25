"use client";

/** 생일 없이 띠 둘만 골라 원진 짝인지 보는 칸이다. 궁합으로 묻는 사람이 많아 원진살 쪽에만 둔다. */
import { useState, type JSX } from "react";

import { BRANCHES, isWonjinPair, type Branch } from "@crossfate/engines/sinsal";

import { KR_BODY, KR_HEADLINE, KR_LABEL } from "@/components/newyear/kr-ui";
import { Button } from "@/components/ui/Button";
import { FIELD_CLASS } from "@/components/ui/Field";
import { animalOf, josa } from "@/lib/sinsal/words";
import { zodiacPairHref } from "@/lib/zodiac-match/address";

const partnerOf = (branch: Branch): Branch => BRANCHES.find((other) => isWonjinPair(branch, other))!;

export function WonjinSigns({ ux }: { ux: string }): JSX.Element {
  const [signs, setSigns] = useState<readonly [Branch | "", Branch | ""]>(["", ""]);
  const [one, two] = signs;
  const uxKey = (name: string) => `${ux}.${name}`;
  const pick = (index: 0 | 1, value: Branch) => setSigns(index === 0 ? [value, two] : [one, value]);
  return (
    <div>
      <h2 className={KR_HEADLINE}>띠 둘로 바로 보기</h2>
      <div className="mt-3 grid max-w-[480px] grid-cols-2 gap-2">
        {(["내 띠", "상대 띠"] as const).map((name, index) => (
          <label key={name} className="min-w-0">
            <span className={`${KR_LABEL} mb-1 block`}>{name}</span>
            <select data-ux-key={uxKey(`sign_${index + 1}`)} value={signs[index]} onChange={(event) => pick(index as 0 | 1, event.target.value as Branch)} className={FIELD_CLASS}>
              <option value="" disabled>
                고르기
              </option>
              {BRANCHES.map((branch) => (
                <option key={branch} value={branch}>
                  {animalOf(branch)}띠
                </option>
              ))}
            </select>
          </label>
        ))}
      </div>
      <div role="status" data-ux-key={uxKey("sign_answer")} className="mt-4 empty:mt-0">
        {one === "" || two === "" ? null : (
          <>
            <p className={KR_HEADLINE}>{isWonjinPair(one, two) ? "원진 짝이에요" : "원진 짝이 아니에요"}</p>
            <p className={`${KR_BODY} mt-1`}>
              {animalOf(one)}띠의 원진 짝은 {josa(`${animalOf(partnerOf(one))}띠`, "이에요")}.
              {isWonjinPair(one, two) ? " 짝이라고 해서 사이가 나쁘다는 뜻은 아니에요." : null}
            </p>
            <Button variant="link" href={zodiacPairHref("ko", { a: BRANCHES.indexOf(one), b: BRANCHES.indexOf(two) })} uxKey={uxKey("to_match")} className="mt-2">
              {animalOf(one)}띠와 {animalOf(two)}띠의 궁합
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
