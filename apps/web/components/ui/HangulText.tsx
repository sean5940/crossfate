import type { JSX } from "react";

import { HeadingText } from "./HeadingText";

/** 다른 언어 글에 든 한국말이다. 화면 읽기 프로그램이 한국어로 읽고 기기가 한글 글꼴을 고르게 언어를 단다. 태국어 낱말은 제목처럼 한 줄에 붙든다. */
export function HangulText({ text, locale }: { text: string; locale: string }): JSX.Element {
  if (locale === "ko") return <>{text}</>;
  return (
    <>
      {text.split(/([\uac00-\ud7a3]+)/).map((part, at) =>
        at % 2 === 0 ? <HeadingText key={at} text={part} locale={locale} /> : (
          <span key={at} lang="ko">
            {part}
          </span>
        ),
      )}
    </>
  );
}
