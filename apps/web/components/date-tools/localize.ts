// 엔진이 한국어로 낸 결과의 글만 화면 언어로 바꾼다. 날짜와 간지, 십신, 고른 날은 손대지 않는다.
import type { TaekilPick, TaekilPurpose } from "@crossfate/engines/date-tools";

import type { DateToolScreenCopy } from "@/content/date-tools";
import { STEMS } from "@/content/date-tools/codes";
import { fmt } from "@/i18n/format";
import type { DateToolTexts } from "@/lib/date-tools/texts";

import type { DateToolResult } from "./compute";

/** 번역이 빠진 칸에 한국어를 보이지 않고 멈춘다. 빠진 칸이 없는지는 시험이 본다. */
function found(text: string | undefined, what: string): string {
  if (!text) throw new Error(`${what} 의 번역이 없다`);
  return text;
}

export function localizeResult(result: DateToolResult, texts: DateToolTexts | null, copy: DateToolScreenCopy): DateToolResult {
  if (texts === null) return result;
  const { disclaimer } = texts;
  const { tenGods } = copy.names;

  if (result.tool === "manse") {
    const rules = result.rules.map(({ key }) => ({
      key,
      text: found((texts.manseRules as Record<string, string>)[key], `만세력 규칙 ${key}`),
    }));
    return { ...result, rules, table: { ...result.table, disclaimer } };
  }

  if (result.tool === "iljin") {
    const { daily } = result;
    const text = found(
      texts.daily[STEMS.indexOf(daily.dayMaster)]?.[STEMS.indexOf(daily.iljin.stem)],
      `하루 글 ${daily.dayMaster}${daily.iljin.stem}`,
    );
    return { ...result, daily: { ...daily, relationLabel: tenGods[daily.relation], text, disclaimer } };
  }

  const { picked } = result;
  const { son, scope, purpose } = texts.taekilRules;
  const ruleTexts: Record<string, string> = { son, scope, purpose: purpose[picked.purpose] };
  return {
    ...result,
    rules: result.rules.map(({ key }) => ({ key, text: found(ruleTexts[key], `택일 규칙 ${key}`) })),
    picked: {
      ...picked,
      picks: picked.picks.map((pick) => ({
        ...pick,
        relationLabel: tenGods[pick.relation],
        reason: reasonText(texts, copy, picked.purpose, pick),
      })),
      rules: Object.values(ruleTexts).join(" "),
      disclaimer,
    },
  };
}

function reasonText(texts: DateToolTexts, copy: DateToolScreenCopy, purpose: TaekilPurpose, pick: TaekilPick): string {
  const { plain, sonFree, text } = texts.reason;
  return fmt(pick.sonFree ? sonFree : plain, {
    god: copy.names.tenGods[pick.relation],
    text: found(text[purpose][pick.relation], `까닭 글 ${purpose} ${pick.relation}`),
  });
}
