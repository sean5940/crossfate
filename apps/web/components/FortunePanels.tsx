import type { LuckyItems } from "@crossfate/narrate";

import { ROW_TITLE_CLASS } from "@/components/fortune-calendar/area-style";
import { KR_BODY, KR_BRAND, KR_CAPTION } from "@/components/newyear/kr-ui";
import { fmt } from "@/i18n/format";
import type { UiMessages } from "@/i18n/messages";
import { rich } from "@/i18n/rich";

type T = UiMessages["fortune"];

const CELL_CLASS = "min-w-0 border-t border-(--kr-seam-line) py-3";
const CELL_LABEL_CLASS = `${KR_CAPTION} text-(--kr-text-muted)`;

/** 행운 요소. 운세에서 사람들이 실제로 챙겨가는 부분이다. 접힌 조각 안에 놓여 칸은 솔기 선으로만 나눈다. */
export function LuckyPanel({ lucky, t }: { lucky: LuckyItems; t: T }) {
  return (
    <section className="pt-2 pb-4">
      <h2 className={KR_BRAND}>{t.luckyTitle}</h2>
      <p className={`${KR_CAPTION} mt-2 text-(--kr-text-muted)`}>{t.luckyIntro}</p>

      <div className="mt-4 grid grid-cols-2 gap-x-4">
        <div className={CELL_CLASS}>
          <p className={CELL_LABEL_CLASS}>{t.luckyColor}</p>
          <div className="mt-1 flex items-center gap-2">
            <span
              className="h-6 w-6 shrink-0 rounded-full border border-(--kr-text-muted)"
              style={{ background: lucky.colorHex }}
            />
            <span className={`${ROW_TITLE_CLASS} min-w-0`}>{lucky.color}</span>
          </div>
        </div>
        <div className={CELL_CLASS}>
          <p className={CELL_LABEL_CLASS}>{t.avoidColor}</p>
          <p className={`${ROW_TITLE_CLASS} mt-1 text-(--kr-text-muted)`}>{lucky.avoidColor}</p>
        </div>
        <div className={CELL_CLASS}>
          <p className={CELL_LABEL_CLASS}>{t.luckyDirection}</p>
          <p className={`${ROW_TITLE_CLASS} mt-1`}>{lucky.direction}</p>
        </div>
        <div className={CELL_CLASS}>
          <p className={CELL_LABEL_CLASS}>{t.luckyNumber}</p>
          <p className={`${ROW_TITLE_CLASS} mt-1 tabular-nums`}>{lucky.number}</p>
        </div>
      </div>

      <div className="border-t border-(--kr-seam-line) pt-3">
        <p className={CELL_LABEL_CLASS}>{fmt(t.thaiZodiac, { year: lucky.buddhistYear })}</p>
        <p className={`${KR_BODY} mt-1`}>
          {rich(fmt(t.thaiZodiacLine, { zodiac: lucky.zodiac, copy: lucky.zodiacCopy }), {
            b: (c) => <span className="font-bold">{c}</span>,
          })}
        </p>
      </div>
    </section>
  );
}
