/** 이름이 든 글 한 토막이다. 두 언어에서만 이름을 감싸고 글자는 어느 언어에서도 바꾸지 않는다. */
import type { JSX, ReactNode } from "react";

import type { KoreanNameLocale } from "@/i18n/korean-name-locales";

import { HANJA_READING } from "./fonts";

/** 브라우저 사전이 잘못 나눠 낱말 가운데서 줄이 바뀌는 말이다(지호, 팔자, 금줄, 여권, 화분, 꽃, 하나). 「불의 오행」 처럼 오행 이름이 붙은 말은 갈리면 「오행이 없다」 로 읽혀 함께 붙든다. */
const THAI_HELD = /(จีโฮ|ปาจื้อ|คึมจุล|พาสปอร์ต|หูกระถาง|ดอกไม้|หนึ่ง|ธาตุ(?:ไม้|ไฟ|ดิน|ทอง|น้ำ))/;

const whole = (key: number, children: ReactNode): JSX.Element => (
  <span key={key} className="whitespace-nowrap">
    {children}
  </span>
);

/** `text` 의 `{name}` 자리에 이름을 넣는다. 번체는 드문 한자가 기기 글꼴에 없을 수 있어 한자 글꼴로 쓰고 태국어는 이름이 줄 끝에서 갈리지 않게 붙든다. */
export function NameText({ text, locale, name = "" }: { text: string; locale: KoreanNameLocale; name?: string }): JSX.Element {
  if (locale === "zh-hant" && name !== "") {
    return (
      <>
        {text.split(/(\{name\})/).map((part, at) =>
          at % 2 === 0 ? part : (
            <span key={at} lang="zh-Hant" className={`${HANJA_READING} whitespace-nowrap`}>
              {name}
            </span>
          ),
        )}
      </>
    );
  }
  if (locale !== "th") return <>{text.replaceAll("{name}", name)}</>;
  return (
    <>
      {text.split(/(\{name\})/).flatMap((part, at) =>
        at % 2 === 0 ? part.split(THAI_HELD).map((word, spot) => (spot % 2 === 0 ? word : whole(at * 100 + spot, word))) : [whole(at * 100, name)],
      )}
    </>
  );
}
