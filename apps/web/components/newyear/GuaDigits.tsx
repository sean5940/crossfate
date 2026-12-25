// 괘 번호 세 자리를 새긴 나무 활자다. 만세력의 활자(`date-tools/WoodType`)와 같은 틀이다.
import type { JSX } from "react";

import { KR_CAPTION } from "@/components/newyear/kr-ui";

const FACE =
  "block bg-(--kr-yeonchija) text-center font-[family-name:var(--kr-font-serif)] font-bold tabular-nums text-(--kr-ottchil) dark:bg-(--kr-ink-muted) dark:text-(--kr-mosi)";
const SIDE = "block border-r-[3px] border-b-[3px] border-(--kr-chija-mid) dark:border-(--kr-seam-night)";

/** 활자 하나다. 읽어 주는 글은 부르는 쪽이 따로 둔다. 토정비결 폼 안에서는 낮은 휴대폰에서 키를 조금 줄인다(`NewyearForm` 의 `--newyear-squeeze`). */
export function DigitType({ digit, place, size }: { digit: number; place?: string; size: "small" | "large" }): JSX.Element {
  return (
    <span aria-hidden="true" className={`${SIDE} ${size === "large" ? "w-[72px] min-[1100px]:w-[88px]" : "w-12 shrink-0"}`}>
      <span className={`${FACE} ${size === "large" ? "text-[40px] leading-[calc(56px-var(--newyear-squeeze,0px)*.11)] min-[1100px]:text-[56px] min-[1100px]:leading-[88px]" : "text-[28px] leading-[44px]"}`}>
        {digit}
      </span>
      {place === undefined ? null : (
        <span className={`${KR_CAPTION} block bg-(--kr-saemosi) py-0.5 text-center font-bold text-(--kr-ottchil)`}>{place}</span>
      )}
    </span>
  );
}

/** 세 자리를 나란히 놓는다. `label` 이 그림을 말로 읽어 준다. */
export function GuaDigits({
  digits,
  label,
}: {
  digits: readonly { digit: number; place: string }[];
  label: string;
}): JSX.Element {
  return (
    <span role="img" aria-label={label} className="flex gap-2 min-[1100px]:gap-3">
      {digits.map(({ digit, place }) => (
        <DigitType key={place} digit={digit} place={place} size="large" />
      ))}
    </span>
  );
}
