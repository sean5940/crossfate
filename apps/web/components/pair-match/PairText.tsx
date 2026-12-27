/** 궁합 글 한 토막이다. 다른 언어 글에 든 한국말에 언어를 달고 태국어 낱말을 한 줄에 붙든다. */
import type { JSX } from "react";

import { HangulText } from "@/components/ui/HangulText";
import { QuestionText } from "@/components/ui/HeadingText";
import type { MatchPageLocale } from "@/i18n/match-page-locales";

/** 브라우저 사전이 낱말 가운데를 끊는 태국어 낱말이다. 외래어와 보기 이름, 앞말에 붙으면 잘못 잘리는 낱말이다. `จอมอง` 처럼 띠 이름과 동사가 붙은 꼴은 사전이 다른 낱말로 읽어 함께 붙든다. 「띠」 를 뜻하는 `ปี` 와 띠 이름도 떼지 않는다. 긴 것을 앞에 두고, 뒤에 홀소리나 성조가 더 붙은 다른 낱말은 뺀다. */
const THAI_HELD =
  /(ซิงเสวียต้าเฉิง|ซูเปอร์มาร์เก็ต|เฟรนช์ฟรายส์|ร้อนตรงนั้น|อู่สิงจิงจี้|อู่สิงต้าอี้|ซานมิ่งทงฮุ่ย|บรรพบุรุษ|เพื่อนบ้าน|ไอน้ำ|ปี(?:นักษัตร|ชวด|ฉลู|ขาล|เถาะ|มะโรง|มะเส็ง|มะเมีย|มะแม|วอก|ระกา|จอ|กุน)|มาสอง|เกี๊ยวซ่า|จอกลับ|ซาจูทันจา|คิมมันแท|วอนจิน|กุงฮับ|แฮโซล|ปาจื้อ|ลี่ชุน|ลักฮะ|ซาฮุ้ย|ซาฮะ|นับแช|พาสปอร์ต|บันทึก|อังกอร์|ขากลับ|มากลอน|มาสบาย|เยลลี่|ซีรีส์|จอบอก|จอมอง|มาบอก|มารอบ|ว่าวอก|เหรอ|เดโม|หมิง|ราคา|ชาบู|แชต|กาอน|นูรี|มารู|ดวง|เปี้ย|หยิม|เต็ง|โบ่ว|กุ่ย|โง่ว|จื้อ|เบ้า|ซิ้ง|อิ้ว|เฮ้ง|ผั่ว)(?![\u0e30-\u0e3a\u0e47-\u0e4e])/;

/** 띠 궁합의 제목이다. 번체는 쉼표로 나뉜 마디에서 먼저 줄을 바꾼다. */
export function PairTitle({ text, locale }: { text: string; locale: MatchPageLocale }): JSX.Element {
  return locale === "zh-hant" ? <QuestionText text={text} locale={locale} /> : <PairText text={text} locale={locale} />;
}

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
