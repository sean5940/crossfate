/** 궁합 글 한 토막이다. 다른 언어 글에 든 한국말에 언어를 달고 태국어 낱말을 한 줄에 붙든다. */
import type { JSX } from "react";

import { HangulText } from "@/components/ui/HangulText";
import type { MatchPageLocale } from "@/i18n/match-page-locales";

/** 브라우저 사전이 낱말 가운데를 끊는 태국어 낱말이다. 외래어와 보기 이름, 앞말에 붙으면 잘못 잘리는 두 낱말이다. 긴 것을 앞에 두고, 뒤에 홀소리나 성조가 더 붙은 다른 낱말은 뺀다. */
const THAI_HELD =
  /(ซานมิ่งทงฮุ่ย|ซาจูทันจา|คิมมันแท|วอนจิน|กุงฮับ|แฮโซล|ปาจื้อ|ลี่ชุน|ลักฮะ|ซาฮุ้ย|ซาฮะ|นับแช|พาสปอร์ต|บันทึก|กาอน|นูรี|มารู|ดวง|เปี้ย|หยิม|เต็ง|โบ่ว|กุ่ย|โง่ว|จื้อ|เบ้า|ซิ้ง|อิ้ว|เฮ้ง|ผั่ว)(?![\u0e30-\u0e3a\u0e47-\u0e4e])/;

export function PairText({ text, locale }: { text: string; locale: MatchPageLocale }): JSX.Element {
  if (locale !== "th") return <HangulText text={text} locale={locale} />;
  return (
    <>
      {text.split(THAI_HELD).map((part, at) =>
        at % 2 === 0 ? <HangulText key={at} text={part} locale={locale} /> : (
          <span key={at} className="whitespace-nowrap">
            {part}
          </span>
        ),
      )}
    </>
  );
}
