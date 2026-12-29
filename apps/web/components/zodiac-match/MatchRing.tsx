/** 띠끼리의 사이를 둥근 판으로 보인다. 사이 하나를 고르면 그 사이의 띠끼리 줄이 이어진다. */
import type { JSX } from "react";

import { tiesOf, ZODIAC_PAIRS } from "@crossfate/engines/zodiac-match";

import { PairText } from "@/components/pair-match/PairText";
import { RingLine, SignRing } from "@/components/zodiac/SignRing";
import type { RingKey, ZodiacHubText, ZodiacUi } from "@/content/zodiac-match/types";
import { fmt } from "@/i18n/format";
import type { ZodiacMatchLocale } from "@/i18n/zodiac-match-locales";
import { listComma } from "@/lib/i18n/word-gap";
import type { SignNames } from "@/lib/zodiac-match/words";

import { hubKey } from "./keys";

/** 좋은 이름은 홍실, 나머지는 청실이다. 색이 안 보여도 고른 이름이 글로 적혀 있다. */
const STROKE: Readonly<Record<RingKey, string>> = {
  yukhap: "stroke-(--kr-somok)",
  samhap: "stroke-(--kr-somok)",
  chung: "stroke-(--kr-jjok)",
  wonjin: "stroke-(--kr-jjok)",
  hae: "stroke-(--kr-jjok)",
};

const pairsOf = (key: RingKey) => ZODIAC_PAIRS.filter(([a, b]) => tiesOf(a, b).includes(key));

export function MatchRing({ locale, ui, ring, names }: { locale: ZodiacMatchLocale; ui: ZodiacUi; ring: ZodiacHubText["ring"]; names: SignNames }): JSX.Element {
  return (
    <SignRing
      name="zodiac-match-ring"
      legend={ui.ringLegend}
      uxKey={hubKey}
      tiles={names.tile}
      views={ring.map(({ key, label, body }) => {
        const pairs = pairsOf(key);
        return {
          id: key,
          label,
          alt: fmt(ui.ringAlt, { label, pairs: pairs.map(([a, b]) => `${names.tile[a]}·${names.tile[b]}`).join(listComma(locale)) }),
          lines: pairs.map(([a, b]) => <RingLine key={`${a}-${b}`} from={a} to={b} stroke={STROKE[key]} />),
          note: <PairText text={body} locale={locale} />,
        };
      })}
    />
  );
}
