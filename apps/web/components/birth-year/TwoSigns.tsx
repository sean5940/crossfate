import type { JSX } from "react";

import { KitFigure } from "@/components/newyear/KitFigure";
import { KR_BRAND, KR_LABEL } from "@/components/newyear/kr-ui";
import { kitAlt } from "@/components/newyear/newyear-copy";
import type { YearInfoLocale } from "@/i18n/birth-year-locales";
import { kitAssetOfBranch } from "@/server/newyear/kit-names";

interface SignSide {
  branch: number;
  name: string;
  /** 「2월 6일까지」 처럼 그 띠인 때다. */
  when: string;
}

/** 바뀌기 앞의 띠와 뒤의 띠다. 바뀐 띠의 그림이 더 크다. */
export function TwoSigns({ locale, before, after }: { locale: YearInfoLocale; before: SignSide; after: SignSide }): JSX.Element {
  return (
    <div className="flex items-end justify-around gap-4 min-[1100px]:justify-start min-[1100px]:gap-16">
      {[
        { ...before, box: 88 },
        { ...after, box: 136 },
      ].map(({ branch, name, box, when }) => (
        <div key={branch} className="flex flex-col items-center text-center">
          <KitFigure asset={kitAssetOfBranch(branch)} size={384} box={box} alt={kitAlt(locale, "grid", kitAssetOfBranch(branch))} />
          <p className={`${KR_BRAND} mt-2`}>{name}</p>
          <p className={KR_LABEL}>{when}</p>
        </div>
      ))}
    </div>
  );
}
