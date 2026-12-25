import type { JSX } from "react";

import type { KoreanNameLocale } from "@/i18n/korean-name-locales";
import { SAMPLE_CARDS, sampleCardSrc } from "@/lib/korean-name/samples";

/** 부채처럼 겹쳐 쥔 보기 카드 세 장이다. 넣기 전에 무엇을 받는지 보인다. 미리 구운 그림이라 스크립트를 기다리지 않는다. */
const PLACE = [
  "left-[1%] top-[8%] w-[42%] -rotate-[8deg]",
  "right-[1%] top-[8%] w-[42%] rotate-[8deg]",
  "left-[27%] top-0 z-10 w-[42%]",
];

export function SampleCards({ locale, label }: { locale: KoreanNameLocale; label: string }): JSX.Element {
  return (
    <div role="img" aria-label={label} className="relative -mx-4 aspect-[100/62] max-w-[430px] overflow-x-clip min-[480px]:mx-auto min-[480px]:overflow-x-visible min-[1100px]:mx-0 min-[1100px]:max-w-none">
      {SAMPLE_CARDS.map(({ shape }, i) => (
        // eslint-disable-next-line @next/next/no-img-element -- 크기를 맞춰 구운 그림이라 변환을 거치지 않는다
        <img
          key={shape}
          src={sampleCardSrc(locale, shape)}
          alt=""
          width={540}
          height={675}
          fetchPriority={i === 2 ? "high" : undefined}
          className={`absolute h-auto outline-2 outline-(--kr-seam-line) dark:outline-(--kr-ink-muted) ${PLACE[i] ?? ""}`}
        />
      ))}
    </div>
  );
}
