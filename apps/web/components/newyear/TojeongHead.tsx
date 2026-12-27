/** 토정비결 조견표 쪽의 머리다. 띠 동물이 있던 곳에 지어낸 생일로 셈한 세 자리 활자를 놓는다. */
import type { JSX } from "react";

import { GuaDigits } from "@/components/newyear/GuaDigits";
import { JogakHeroDay } from "@/components/newyear/JogakHeroDay";
import { KR_BODY, KR_DISPLAY } from "@/components/newyear/kr-ui";
import { fillCopy } from "@/components/newyear/newyear-copy";
import { HeadingText } from "@/components/ui/HeadingText";
import type { TojeongCopy } from "@/content/tojeong";
import type { NewyearLocale } from "@/i18n/newyear-locales";
import type { TojeongPageView } from "@/server/newyear/tojeong-page";

export function TojeongHead({ locale, copy, view }: { locale: NewyearLocale; copy: TojeongCopy; view: TojeongPageView }): JSX.Element {
  const { gua } = view.example;
  const { places } = copy;
  return (
    <header className="relative z-10 min-w-0 bg-(--kr-piece-hero) outline-2 outline-(--kr-seam-line)">
      <JogakHeroDay width={960} height={0} sidePiece={44} className="absolute inset-0 min-[1100px]:grid-cols-[64px_minmax(0,1fr)_64px]!">
        {null}
      </JogakHeroDay>
      <div className="relative flex flex-col items-center gap-[calc(12px-var(--newyear-squeeze,0px)*.055)] px-[52px] py-[calc(16px-var(--newyear-squeeze,0px)*.085)] text-center max-[379px]:gap-2 max-[379px]:py-2 min-[1100px]:gap-5 min-[1100px]:px-[84px] min-[1100px]:py-7">
        <div className="min-w-0">
          <h1 className={`${KR_DISPLAY} kr-hero-title text-balance`}>
            <HeadingText text={copy.heading} locale={locale} />
          </h1>
          <p className={`${KR_BODY} mt-1`}>
            <HeadingText text={copy.lead} locale={locale} />
          </p>
        </div>
        <GuaDigits
          label={fillCopy(copy.digitsLabel, { key: gua.key })}
          digits={[
            { digit: gua.upper, place: places.upper },
            { digit: gua.middle, place: places.middle },
            { digit: gua.lower, place: places.lower },
          ]}
        />
      </div>
    </header>
  );
}
