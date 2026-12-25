/**
 * 한 사람의 일생을 여덟 폭으로 이은 병풍이다. 조선 후기 평생도의 틀을 가져왔다.
 * 휴대폰에서는 폭을 위아래로 잇고 넓은 폭에서는 여덟 폭을 나란히 세운다. 폭의 가장자리를 번갈아 기울여 접힌 자리를 보인다.
 */
import type { JSX } from "react";

import { KitFigure } from "@/components/newyear/KitFigure";
import { KR_BODY, KR_BRAND, KR_CAPTION, KR_LABEL } from "@/components/newyear/kr-ui";
import type { AgeYearView } from "@/server/birth-year/age-year";
import type { KitAsset } from "@/server/newyear/kit-names";

type Fold = AgeYearView["screen"]["folds"][number];

/** 지난 폭은 쑥, 지금은 치자, 남은 폭은 옅은 치자다. 색을 몰라도 폭마다 「몇 년 전·뒤」 가 적혀 있다. */
const TONES: Readonly<Record<Fold["time"], string>> = {
  past: "bg-(--kr-yeonssuk) dark:bg-(--kr-ssuk-night)",
  now: "bg-(--kr-chija)",
  ahead: "bg-(--kr-yeonchija) dark:bg-(--kr-ottchil-raised)",
};

/** 짝수 폭과 홀수 폭이 반대로 기운다. */
const SLANTS = [
  "[clip-path:polygon(0_0,100%_0,calc(100%-10px)_100%,10px_100%)] min-[1100px]:[clip-path:polygon(0_0,100%_14px,100%_calc(100%-14px),0_100%)]",
  "[clip-path:polygon(10px_0,calc(100%-10px)_0,100%_100%,0_100%)] min-[1100px]:[clip-path:polygon(0_14px,100%_0,100%_100%,0_calc(100%-14px))]",
] as const;

export function LifeScreen({
  folds,
  asset,
  alt,
  uxKey,
}: {
  folds: readonly Fold[];
  /** 「지금」 폭에 세우는 띠 인형이다. */
  asset: KitAsset;
  alt: string;
  uxKey: string;
}): JSX.Element {
  return (
    <ol data-ux-key={uxKey} className="grid gap-[2px] min-[1100px]:grid-cols-8">
      {folds.map(({ key, year, name, note, when, time }, index) => (
        <li
          key={key}
          data-fold={time}
          aria-current={time === "now" ? "date" : undefined}
          className={`relative isolate grid grid-cols-[72px_minmax(0,1fr)_auto] items-center gap-x-3 px-6 py-4 min-[1100px]:flex min-[1100px]:min-h-[260px] min-[1100px]:flex-col min-[1100px]:items-start min-[1100px]:px-2.5 min-[1100px]:py-8 ${
            time === "now" ? "text-(--kr-ottchil)" : ""
          }`}
        >
          <span aria-hidden="true" className={`absolute inset-0 -z-10 ${TONES[time]} ${SLANTS[index % 2] ?? ""}`} />
          <span className={`${KR_BRAND} tabular-nums`}>{year}</span>{" "}
          <span className="min-w-0">
            <span className={`${KR_BODY} block font-bold`}>{name}</span>{" "}
            <span className={`${KR_LABEL} block`}>{note}</span>
          </span>{" "}
          <span className="flex items-center gap-2 min-[1100px]:mt-auto min-[1100px]:flex-col-reverse min-[1100px]:items-start">
            <span className={`${KR_CAPTION} font-bold whitespace-nowrap`}>{when}</span>
            {time === "now" ? <KitFigure asset={asset} size={160} box={72} alt={alt} surface="head" /> : null}
          </span>
        </li>
      ))}
    </ol>
  );
}
