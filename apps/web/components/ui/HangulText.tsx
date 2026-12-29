import type { JSX } from "react";

import { HAS_THAI } from "@/lib/i18n/line-breaks";

import { HeadingText } from "./HeadingText";

const SYLLABLES = /([\uac00-\ud7a3]+)/;
/** 태국어가 아닌 글에 든 태국 글자도 나눈다. */
const WITH_THAI = /([\uac00-\ud7a3]+|[\u0e01-\u0e4e]+)/;
const WITH_JAMO = /([\u3131-\u3163\uac00-\ud7a3]+)/;

/** 다른 언어 글에 든 한국말이다. 화면 읽기 프로그램이 한국어로 읽고 기기가 한글 글꼴을 고르게 언어를 단다. `jamo` 면 「ㄱ」 같은 낱자에도 단다. 태국어 글의 낱말은 제목처럼 한 줄에 붙들고 다른 언어 글에 든 태국말에는 태국어를 단다. */
export function HangulText({ text, locale, jamo = false }: { text: string; locale: string; jamo?: boolean }): JSX.Element {
  if (locale === "ko") return <>{text}</>;
  const foreign = jamo ? WITH_JAMO : locale === "th" ? SYLLABLES : WITH_THAI;
  return (
    <>
      {text.split(foreign).map((part, at) =>
        at % 2 === 0 ? <HeadingText key={at} text={part} locale={locale} /> : (
          <span key={at} lang={HAS_THAI.test(part) ? "th" : "ko"}>
            {part}
          </span>
        ),
      )}
    </>
  );
}
