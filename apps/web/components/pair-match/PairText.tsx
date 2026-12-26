/** 궁합 글 한 토막이다. 다른 언어 글에 든 한국말에 언어를 달고 태국어의 외래어를 한 줄에 붙든다. */
import type { JSX } from "react";

import { HangulText } from "@/components/ui/HangulText";
import type { MatchPageLocale } from "@/i18n/match-page-locales";

/** 브라우저 사전에 없어 낱말 가운데서 줄이 바뀌는 태국어 외래어다. 긴 이름을 앞에 둔다. */
const THAI_LOANWORDS =
  /(ซานมิ่งทงฮุ่ย|ซาจูทันจา|คิมมันแท|วอนจิน|กุงฮับ|แฮโซล|ปาจื้อ|ลี่ชุน|ลักฮะ|ซาฮุ้ย|ซาฮะ|นับแช|เปี้ย|หยิม|เต็ง|โบ่ว|กุ่ย|โง่ว|จื้อ|เบ้า|ซิ้ง|อิ้ว|เฮ้ง|ผั่ว)/;

export function PairText({ text, locale }: { text: string; locale: MatchPageLocale }): JSX.Element {
  if (locale !== "th") return <HangulText text={text} locale={locale} />;
  return (
    <>
      {text.split(THAI_LOANWORDS).map((part, at) =>
        at % 2 === 0 ? <HangulText key={at} text={part} locale={locale} /> : (
          <span key={at} className="whitespace-nowrap">
            {part}
          </span>
        ),
      )}
    </>
  );
}
